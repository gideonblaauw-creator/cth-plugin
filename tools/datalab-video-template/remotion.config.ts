import {Config} from '@remotion/cli/config';
import os from 'node:os';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);
Config.setConcurrency(Math.max(1, Math.min(os.cpus().length, 8)));