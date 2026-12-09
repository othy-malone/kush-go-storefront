#!/usr/bin/env node
// Local PostgreSQL for KUSH GO development.
//   npm run db init    create the cluster and the kushgo database (first time)
//   npm run db start   start it
//   npm run db stop    stop it
//   npm run db         show whether it is running
// Data is kept in ~/.kushgo/pgdata, outside OneDrive and git.
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const port = "5438";
const user = "kushgo";
const password = "kushgo_local";
const home = join(homedir(), ".kushgo");
const pgdata = join(home, "pgdata");
const exe = process.platform === "win32" ? ".exe" : "";

const binDir = [process.env.PG_BIN, join(homedir(), ".bitbladi-pg", "16", "bin"), "C:/Program Files/PostgreSQL/16/bin", "/usr/lib/postgresql/16/bin"]
  .filter(Boolean)
  .find((dir) => existsSync(join(dir, `pg_ctl${exe}`)));
const bin = (name) => {
  if (!binDir) throw new Error("PostgreSQL 16 binaries not found. Set PG_BIN to the folder with pg_ctl.");
  return join(binDir, name + exe);
};

const isRunning = () => spawnSync(bin("pg_ctl"), ["status", "-D", pgdata]).status === 0;
const isReady = () => spawnSync(bin("pg_isready"), ["-h", "127.0.0.1", "-p", port]).status === 0;

function start() {
  if (isRunning()) return console.log(`PostgreSQL already running on 127.0.0.1:${port}`);
  const log = join(home, "server.log");
  const opts = `-p ${port} -c listen_addresses=127.0.0.1`;
  if (process.platform === "win32") {
    // postgres needs its own console on Windows, or its child processes fail to start.
    const ps = `Start-Process -WindowStyle Hidden -FilePath '${bin("pg_ctl")}' -ArgumentList 'start','-D','"${pgdata}"','-l','"${log}"','-o','"${opts}"'`;
    execFileSync("powershell", ["-NoProfile", "-Command", ps], { stdio: "inherit" });
  } else {
    execFileSync(bin("pg_ctl"), ["start", "-D", pgdata, "-l", log, "-o", opts], { stdio: "inherit" });
  }
  const until = Date.now() + 30000;
  while (!isReady()) {
    if (Date.now() > until) throw new Error(`PostgreSQL did not start, see ${log}`);
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 300);
  }
  console.log(`PostgreSQL running on 127.0.0.1:${port}`);
}

function init() {
  if (!existsSync(join(pgdata, "PG_VERSION"))) {
    mkdirSync(home, { recursive: true });
    const pwfile = join(home, ".pw");
    writeFileSync(pwfile, password);
    try {
      execFileSync(bin("initdb"), ["-D", pgdata, "-U", user, `--pwfile=${pwfile}`, "-A", "scram-sha-256", "-E", "UTF8", "--locale=C"], { stdio: "inherit" });
    } finally {
      rmSync(pwfile, { force: true });
    }
  }
  start();
  const r = spawnSync(bin("createdb"), ["-h", "127.0.0.1", "-p", port, "-U", user, "kushgo"], { encoding: "utf8", env: { ...process.env, PGPASSWORD: password } });
  console.log(r.status === 0 ? "Created database kushgo" : /already exists/.test(r.stderr) ? "Database kushgo exists" : r.stderr);
  console.log(`\nPut this in .env:\nDATABASE_URL="postgresql://${user}:${password}@127.0.0.1:${port}/kushgo"`);
}

const cmd = process.argv[2];
if (cmd === "init") init();
else if (cmd === "start") start();
else if (cmd === "stop") {
  if (isRunning()) execFileSync(bin("pg_ctl"), ["stop", "-D", pgdata, "-m", "fast"], { stdio: "inherit" });
  console.log("PostgreSQL stopped");
} else console.log(isRunning() ? `PostgreSQL running on 127.0.0.1:${port}` : "PostgreSQL is stopped");
