import childProcess from 'child_process';
import dotenv from 'dotenv';

dotenv.config();
dotenv.populate(process.env, {
  HASH: childProcess.execSync('git rev-parse --short HEAD').toString().trim(),
});
