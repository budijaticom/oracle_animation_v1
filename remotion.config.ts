import {Config} from '@remotion/cli/config';

// Tuned for a 2-core VPS with no GPU
Config.setConcurrency(2);
Config.setVideoImageFormat('jpeg');
// Software WebGL — safe on headless servers, no GPU required
Config.setChromiumOpenGlRenderer('swangle');
Config.setOverwriteOutput(true);
