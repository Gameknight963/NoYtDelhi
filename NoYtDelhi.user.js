// ==UserScript==
// @name         YouTube Classic (Pre-2025) Controls
// @namespace    https://github.com/Gameknight963
// @version      1.3.3
// @description  Restores the classic player layout and icons using the live DOM, without experiment flags.
// @match        https://www.youtube.com/*
// @match        https://www.youtube-nocookie.com/embed/*
// @grant        none
// @run-at       document-start
// @license      MIT
// ==/UserScript==

(() => {
  'use strict';
  // Reload for changes
  const CONFIG = Object.freeze({
    restoreControls: true,
    classicControlIcons: true, // Requires restoreControls
    redProgress: true,
    classicSeekbar: true, // Thin track and classic scrubber/hover styling.
    classicHeatmap: true, // Classic flat, translucent "most replayed" graph.
    classicSeekPreview: true, // Smaller thumbnail with plain text underneath.
    classicTooltips: true, // Classic control-button hover labels and shortcut text.
    hideFullscreenActions: true, // Hide the like/comment/share row above the controls.
    classicAutoplay: true,
    classicBottomGradient: true, // Dark fade from the bottom of controls
    classicPlaybackFeedback: true, // The thing which appears when you click the screen
    classicSeekFeedback: true, // The thing which appears when you press the arrows
    hideSeekbarBubble: true, // Hide the newer +5/-5 bubble attached to the seekbar.
    seekStyle: 'arrows', // Options: 'arrows' - classic three-arrow circle, 'native' - current one
    showSeekSeconds: true,
  });

  // Optional visual tuning. Usually these can be left alone.
  const ADVANCED = Object.freeze({
    fullscreenIconScale: 1.08, // Small optical size adjustment; stays centered in its button.
    heatmapHeight: 40, // Large-player mode uses 1.5 times this height.
    seekbarIdleHeight: 3,
    seekbarHoverHeight: 5,
    seekbarChapterHoverScale: 1.8, // Extra expansion for the chapter under the pointer.
    seekbarScrubberSize: 13,
    seekPreviewWidth: 160, // Large-player mode scales this by 1.5.
    seekBackgroundOpacity: 0.4, // 0 = transparent, 1 = solid black
    seekCircleSize: 110, // Classic desktop diameter in CSS pixels (reference screenshot is scaled)
    seekSideInsetPercent: 15, // Circle centers, measured from the left/right edge
    seekSecondsLabel: 'seconds', // Used when the native overlay only supplies a number
    feedbackDurationMs: 500, // Central bezel; seek overlays retain YouTube's native timing
    feedbackScale: 2,
  });
  const STYLE_ID = 'oldyt-dom-style';
  if (document.getElementById(STYLE_ID)) return;

  const ICONS = {
  "play": "<svg class=\"oldyt-classic-svg\" focusable=\"false\" viewBox=\"0 0 36 36\"><path d=\"M 12,26 18.5,22 18.5,14 12,10 z M 18.5,22 25,18 25,18 18.5,14 z\"></path></svg>",
  "prev": "<svg class=\"oldyt-classic-svg\" focusable=\"false\" viewBox=\"0 0 36 36\"><path d=\"m 12,12 h 2 v 12 h -2 z m 3.5,6 8.5,6 V 12 z\"></path></svg>",
  "next": "<svg class=\"oldyt-classic-svg\" focusable=\"false\" viewBox=\"0 0 36 36\"><path d=\"M 12,24 20.5,18 12,12 V 24 z M 22,12 v 12 h 2 V 12 h -2 z\"></path></svg>",
  "subtitles": "<svg class=\"oldyt-classic-svg\" focusable=\"false\" viewBox=\"0 0 36 36\"><path d=\"M11,11 C9.89,11 9,11.9 9,13 L9,23 C9,24.1 9.89,25 11,25 L25,25 C26.1,25 27,24.1 27,23 L27,13 C27,11.9 26.1,11 25,11 L11,11 Z M17,17 L15.5,17 L15.5,16.5 L13.5,16.5 L13.5,19.5 L15.5,19.5 L15.5,19 L17,19 L17,20 C17,20.55 16.55,21 16,21 L13,21 C12.45,21 12,20.55 12,20 L12,16 C12,15.45 12.45,15 13,15 L16,15 C16.55,15 17,15.45 17,16 L17,17 L17,17 Z M24,17 L22.5,17 L22.5,16.5 L20.5,16.5 L20.5,19.5 L22.5,19.5 L22.5,19 L24,19 L24,20 C24,20.55 23.55,21 23,21 L20,21 C19.45,21 19,20.55 19,20 L19,16 C19,15.45 19.45,15 20,15 L23,15 C23.55,15 24,15.45 24,16 L24,17 L24,17 Z\" fill=\"#fff\"></path></svg>",
  "settings": "<svg class=\"oldyt-classic-svg\" focusable=\"false\" viewBox=\"0 0 36 36\"><path d=\"m 23.94,18.78 c .03,-0.25 .05,-0.51 .05,-0.78 0,-0.27 -0.02,-0.52 -0.05,-0.78 l 1.68,-1.32 c .15,-0.12 .19,-0.33 .09,-0.51 l -1.6,-2.76 c -0.09,-0.17 -0.31,-0.24 -0.48,-0.17 l -1.99,.8 c -0.41,-0.32 -0.86,-0.58 -1.35,-0.78 l -0.30,-2.12 c -0.02,-0.19 -0.19,-0.33 -0.39,-0.33 l -3.2,0 c -0.2,0 -0.36,.14 -0.39,.33 l -0.30,2.12 c -0.48,.2 -0.93,.47 -1.35,.78 l -1.99,-0.8 c -0.18,-0.07 -0.39,0 -0.48,.17 l -1.6,2.76 c -0.10,.17 -0.05,.39 .09,.51 l 1.68,1.32 c -0.03,.25 -0.05,.52 -0.05,.78 0,.26 .02,.52 .05,.78 l -1.68,1.32 c -0.15,.12 -0.19,.33 -0.09,.51 l 1.6,2.76 c .09,.17 .31,.24 .48,.17 l 1.99,-0.8 c .41,.32 .86,.58 1.35,.78 l .30,2.12 c .02,.19 .19,.33 .39,.33 l 3.2,0 c .2,0 .36,-0.14 .39,-0.33 l .30,-2.12 c .48,-0.2 .93,-0.47 1.35,-0.78 l 1.99,.8 c .18,.07 .39,0 .48,-0.17 l 1.6,-2.76 c .09,-0.17 .05,-0.39 -0.09,-0.51 l -1.68,-1.32 0,0 z m -5.94,2.01 c -1.54,0 -2.8,-1.25 -2.8,-2.8 0,-1.54 1.25,-2.8 2.8,-2.8 1.54,0 2.8,1.25 2.8,2.8 0,1.54 -1.25,2.8 -2.8,2.8 l 0,0 z\" fill=\"#fff\"></path></svg>",
  "size": "<svg class=\"oldyt-classic-svg\" focusable=\"false\" viewBox=\"0 0 36 36\"><path d=\"m 26,13 0,10 -16,0 0,-10 z m -14,2 12,0 0,6 -12,0 0,-6 z\" fill=\"#fff\" fill-rule=\"evenodd\"></path></svg>",
  "pip": "<svg class=\"oldyt-classic-svg\" focusable=\"false\" viewBox=\"0 0 36 36\"><path d=\"M25,17 L17,17 L17,23 L25,23 L25,17 L25,17 Z M29,25 L29,10.98 C29,9.88 28.1,9 27,9 L9,9 C7.9,9 7,9.88 7,10.98 L7,25 C7,26.1 7.9,27 9,27 L27,27 C28.1,27 29,26.1 29,25 L29,25 Z M27,25.02 L9,25.02 L9,10.97 L27,10.97 L27,25.02 L27,25.02 Z\" fill=\"#fff\"></path></svg>",
  "remote": "<svg class=\"oldyt-classic-svg\" focusable=\"false\" viewBox=\"0 0 36 36\"><path d=\"M27,9 L9,9 C7.9,9 7,9.9 7,11 L7,14 L9,14 L9,11 L27,11 L27,25 L20,25 L20,27 L27,27 C28.1,27 29,26.1 29,25 L29,11 C29,9.9 28.1,9 27,9 L27,9 Z M7,24 L7,27 L10,27 C10,25.34 8.66,24 7,24 L7,24 Z M7,20 L7,22 C9.76,22 12,24.24 12,27 L14,27 C14,23.13 10.87,20 7,20 L7,20 Z M7,16 L7,18 C11.97,18 16,22.03 16,27 L18,27 C18,20.92 13.07,16 7,16 L7,16 Z\" fill=\"#fff\"></path></svg>",
  "fullscreen": "<svg class=\"oldyt-classic-svg\" focusable=\"false\" viewBox=\"0 0 36 36\"><g><path d=\"m 10,16 2,0 0,-4 4,0 0,-2 L 10,10 l 0,6 0,0 z\"></path></g><g><path d=\"m 20,10 0,2 4,0 0,4 2,0 L 26,10 l -6,0 0,0 z\"></path></g><g><path d=\"m 24,24 -4,0 0,2 L 26,26 l 0,-6 -2,0 0,4 0,0 z\"></path></g><g><path d=\"M 12,20 10,20 10,26 l 6,0 0,-2 -4,0 0,-4 0,0 z\"></path></g></svg>",
  "pause": "<svg class=\"oldyt-classic-svg\" viewBox=\"0 0 36 36\" focusable=\"false\"><path fill=\"#fff\" d=\"M 12,26 16,26 16,10 12,10 z M 21,26 25,26 25,10 21,10 z\"/></svg>",
  "volume": "<svg class=\"oldyt-classic-svg\" viewBox=\"0 0 36 36\" focusable=\"false\"><path fill=\"#fff\" d=\"M8,21 L12,21 L17,26 L17,10 L12,15 L8,15 L8,21 Z M19,14 L19,22 C20.48,21.32 21.5,19.77 21.5,18 C21.5,16.26 20.48,14.74 19,14 ZM19,11.29 C21.89,12.15 24,14.83 24,18 C24,21.17 21.89,23.85 19,24.71 L19,26.77 C23.01,25.86 26,22.28 26,18 C26,13.72 23.01,10.14 19,9.23 L19,11.29 Z\"/></svg>",
  "muted": "<svg class=\"oldyt-classic-svg\" viewBox=\"0 0 36 36\" focusable=\"false\"><path fill=\"#fff\" d=\"m 21.48,17.98 c 0,-1.77 -1.02,-3.29 -2.5,-4.03 v 2.21 l 2.45,2.45 c .03,-0.2 .05,-0.41 .05,-0.63 z m 2.5,0 c 0,.94 -0.2,1.82 -0.54,2.64 l 1.51,1.51 c .66,-1.24 1.03,-2.65 1.03,-4.15 0,-4.28 -2.99,-7.86 -7,-8.76 v 2.05 c 2.89,.86 5,3.54 5,6.71 z M 9.25,8.98 l -1.27,1.26 4.72,4.73 H 7.98 v 6 H 11.98 l 5,5 v -6.73 l 4.25,4.25 c -0.67,.52 -1.42,.93 -2.25,1.18 v 2.06 c 1.38,-0.31 2.63,-0.95 3.69,-1.81 l 2.04,2.05 1.27,-1.27 -9,-9 -7.72,-7.72 z m 7.72,.99 -2.09,2.08 2.09,2.09 V 9.98 z\"/></svg>",
  "replay": "<svg class=\"oldyt-classic-svg\" viewBox=\"0 0 36 36\" focusable=\"false\"><path fill=\"#fff\" d=\"M 18,11 V 7 l -5,5 5,5 v -4 c 3.3,0 6,2.7 6,6 0,3.3 -2.7,6 -6,6 -3.3,0 -6,-2.7 -6,-6 h -2 c 0,4.4 3.6,8 8,8 4.4,0 8,-3.6 8,-8 0,-4.4 -3.6,-8 -8,-8 z\"/></svg>",
  "exitFullscreen": "<svg class=\"oldyt-classic-svg\" viewBox=\"0 0 36 36\" focusable=\"false\"><path fill=\"#fff\" d=\"M10 14h4v-4h2v6h-6z M20 10h2v4h4v2h-6z M26 22h-4v4h-2v-6h6z M16 26h-2v-4h-4v-2h6z\"/></svg>",
  "speed": "<svg class=\"oldyt-classic-svg\" fill=\"currentColor\" height=\"100%\" viewBox=\"0 0 36 36\" width=\"100%\"><path d=\"M 10.00 13.37 v 9.24 c .00 1.12 1.15 1.76 1.98 1.11 L 18.33 18.66 v 3.95 c .00 1.12 1.15 1.77 1.98 1.11 L 27.50 18.00 l -7.18 -5.73 C 19.49 11.60 18.33 12.25 18.33 13.37 v 3.95 l -6.34 -5.06 C 11.15 11.60 10.00 12.25 10.00 13.37 Z\"></path></svg>",
  "stop": "<svg class=\"oldyt-classic-svg\" viewBox=\"0 0 36 36\" focusable=\"false\"><path fill=\"#fff\" d=\"M 12,25 19,25 19,11 12,11 z M 19,25 26,25 26,11 19,11 z\"/></svg>",
  "volumeLow": "<svg class=\"oldyt-classic-svg\" viewBox=\"0 0 36 36\" focusable=\"false\"><path fill=\"#fff\" d=\"M8,21 L12,21 L17,26 L17,10 L12,15 L8,15 L8,21 Z M19,14 L19,22 C20.48,21.32 21.5,19.77 21.5,18 C21.5,16.26 20.48,14.74 19,14 Z\"/></svg>",
  "slow": "<svg class=\"oldyt-classic-svg\" viewBox=\"0 0 36 36\" focusable=\"false\"><path fill=\"#fff\" d=\"M 26.00 13.37 c .00 -1.12 -1.15 -1.77 -1.98 -1.11 L 17.66 17.33 V 13.37 c .00 -1.12 -1.15 -1.77 -1.98 -1.11 L 8.50 18.00 l 7.18 5.73 c .82 .65 1.98 .01 1.98 -1.11 v -3.96 l 6.34 5.06 c .82 .66 1.98 .01 1.98 -1.10 V 13.37 Z\"/></svg>",
  "subtitlesLines": "<svg class=\"oldyt-classic-svg\" viewBox=\"0 0 36 36\" focusable=\"false\"><path fill=\"#fff\" d=\"M11,11 C9.9,11 9,11.9 9,13 L9,23 C9,24.1 9.9,25 11,25 L25,25 C26.1,25 27,24.1 27,23 L27,13 C27,11.9 26.1,11 25,11 L11,11 Z M11,17 L14,17 L14,19 L11,19 L11,17 L11,17 Z M20,23 L11,23 L11,21 L20,21 L20,23 L20,23 Z M25,23 L22,23 L22,21 L25,21 L25,23 L25,23 Z M25,19 L16,19 L16,17 L25,17 L25,19 L25,19 Z\"/></svg>"
};
  // Known native feedback shapes from the supplied player, plus the classic assets.
  const feedbackShapeKey = paths => paths.map(path => path.replace(/[\s,]+/g, '')).join('|');
  const FEEDBACK_SHAPES = new Map([
    ["M178.6L10.894.99C9.394.117.55.197.56.93C7.56.937.56.937.56.93L7.529.06C7.530.89.3931.8810.8931C10.893110.893110.8931L1727.4C1727.41727.41727.4C1727.41727.41727.4L178.6C178.6178.6178.6C178.6178.6178.6ZM178.6L178.6C178.6178.6178.6C178.6178.6178.6V27.4C1727.41727.41727.4C1727.41727.41727.4L3318C331833183318C331833183318V18L178.6C178.6178.6178.6C178.6178.6178.6Z", "play"],
    ["M12.754.5L9.754.5C9.154.58.584.738.155.15C7.735.587.56.157.56.75L7.529.25C7.529.847.7330.418.1530.84C8.5831.269.1531.59.7531.5L12.7531.5C13.3431.513.9131.2614.3430.84C14.7630.411529.841529.25L156.75C156.1514.765.5814.345.15C13.914.7313.344.512.754.5ZM26.254.5L23.254.5C22.654.522.084.7321.655.15C21.235.58216.15216.75V29.25C2129.8421.2330.4121.6530.84C22.0831.2622.6531.523.2531.5L26.2531.5C26.8431.527.4131.2627.8430.84C28.2630.4128.529.8428.529.25V6.75L28.56.75C28.56.1528.265.5827.845.15C27.414.7326.844.526.254.5Z", "pause"],
    ["M186L96C8.2067.446.316.876.87C6.317.4468.2069L627C627.796.3128.556.8729.12C7.4429.688.2030930L1830C183018301830C183018301830L186C183018301830C183018301830ZM276L186C186186186C186186186V30C183018301830C183018301830L2730C27.793028.5529.6829.1229.12C29.6828.553027.793027V9L309C308.2029.687.4429.126.87C28.556.3127.796276Z", "stop"],
    ["M21.203.01L213H3L2.793.01C2.303.061.843.291.513.65C1.184.02.994.5015V19L1.0119.20C1.0519.661.2620.081.5820.41C1.9120.732.3320.942.7920.99L321H21L21.2020.98C21.6620.9422.0820.7322.4120.41C22.7320.0822.9419.6622.9919.20L2319V5C23.004.5022.814.0222.483.65C22.153.2921.693.0621.203.01ZM319V5H21V19H3ZM6.978.34C6.428.645.969.095.649.63L5.509.87C5.1610.534.9911.26512L5.0012.27C5.0412.925.2113.555.5014.12L5.6414.36C5.9614.906.4215.356.9715.65L7.2115.77C7.7916.018.4316.069.0315.91L9.2915.83C9.8815.6110.3915.2310.7714.73C10.9314.5311.0014.2710.9714.02C10.9413.7710.8213.5310.6313.37C10.4413.2010.1913.119.9313.12C9.6813.139.4413.249.2613.43L9.1913.50C9.0513.708.8513.858.6213.94L8.5413.97C8.3514.028.1614.007.9913.92L7.9113.88C7.6713.757.4813.567.3513.32L7.2813.20C7.1112.887.0212.527.0012.16L712C6.9911.587.0911.167.2810.79L7.3510.67C7.4810.437.6710.247.9110.11C8.1010.008.329.978.5410.02L8.6210.05C8.8110.128.9810.249.1110.39L9.1910.49L9.2610.57C9.4310.749.6610.859.9110.87C10.1510.8910.4010.8110.5910.66C10.7910.5110.9210.2910.9610.05C11.019.8010.969.5510.839.34L10.779.26L10.609.05C10.248.659.798.359.298.16L9.038.08C8.347.917.608.006.978.34ZM14.978.34C14.428.6413.969.0913.649.63L13.509.87C13.1610.5312.9911.261312L13.0012.27C13.0412.9213.2113.5513.5014.12L13.6414.36C13.9614.9014.4215.3514.9715.65L15.2115.77C15.7916.0116.4316.0617.0315.91L17.2915.83C17.8815.6118.3915.2318.7714.73C18.9314.5319.0014.2718.9714.02C18.9413.7718.8213.5318.6313.37C18.4413.2018.1913.1117.9313.12C17.6813.1317.4413.2417.2613.43L17.1913.50C17.0513.7016.8513.8516.6213.94L16.5413.97C16.3514.0216.1614.0015.9913.92L15.9113.88C15.6713.7515.4813.5615.3513.32L15.2813.20C15.1112.8815.0212.5215.0012.16L1512C14.9911.5815.0911.1615.2810.79L15.3510.67C15.4810.4315.6710.2415.9110.11C16.1010.0016.329.9716.5410.02L16.6210.05C16.8110.1216.9810.2417.1110.39L17.1910.49L17.2610.57C17.4310.7417.6610.8517.9110.87C18.1510.8918.4010.8118.5910.66C18.7910.5118.9210.2918.9610.05C19.019.8018.969.5518.839.34L18.779.26L18.609.05C18.248.6517.798.3517.298.16L17.038.08C16.347.9115.608.0014.978.34Z", "subtitles"],
    ["M21.203.01L213H3L2.793.01C2.303.061.843.291.513.65C1.184.02.994.5015V19L1.0119.20C1.0519.661.2620.081.5820.41C1.9120.732.3320.942.7920.99L321H21L21.2020.98C21.6620.9422.0820.7322.4120.41C22.7320.0822.9419.6622.9919.20L2319V5C23.004.5022.814.0222.483.65C22.153.2921.693.0621.203.01ZM319V5H21V19H3ZM811H6C5.73115.4811.105.2911.29C5.1011.48511.73512C512.265.1012.515.2912.70C5.4812.895.7313613H8C8.26138.5112.898.7012.70C8.8912.51912.26912C911.738.8911.488.7011.29C8.5111.108.2611811ZM1811H12C11.731111.4811.1011.2911.29C11.1011.481111.731112C1112.2611.1012.5111.2912.70C11.4812.8911.73131213H18C18.261318.5112.8918.7012.70C18.8912.511912.261912C1911.7318.8911.4818.7011.29C18.5111.1018.26111811ZM1815H16C15.731515.4815.1015.2915.29C15.1015.481515.731516C1516.2615.1016.5115.2916.70C15.4816.8915.73171617H18C18.261718.5116.8918.7016.70C18.8916.511916.261916C1915.7318.8915.4818.7015.29C18.5115.1018.26151815ZM1215H6C5.73155.4815.105.2915.29C5.1015.48515.73516C516.265.1016.515.2916.70C5.4816.895.7317617H12C12.261712.5116.8912.7016.70C12.8916.511316.261316C1315.7312.8915.4812.7015.29C12.5115.1012.26151215Z", "subtitlesLines"],
  ]);
  for (const key of ["play", "pause", "stop", "prev", "next", "replay", "muted", "volumeLow", "volume", "speed", "slow", "subtitles", "subtitlesLines"]) {
    FEEDBACK_SHAPES.set(feedbackShapeKey([...ICONS[key].matchAll(/\bd="([^"]+)"/g)].map(match => match[1])), key);
  }
  const css = `
    .html5-video-player[data-oldyt-dom] { --oldyt-height:48px; --oldyt-button:48px; --oldyt-icon:44px; --oldyt-play:46px; --oldyt-mute-icon:36px; }
    .html5-video-player[data-oldyt-dom].ytp-big-mode { --oldyt-height:54px; --oldyt-button:54px; --oldyt-icon:50px; --oldyt-play:69px; --oldyt-mute-icon:42px; }
    .html5-video-player[data-oldyt-dom].ytp-small-mode,
    .html5-video-player[data-oldyt-dom].ytp-xsmall-width-mode { --oldyt-height:36px; --oldyt-button:36px; --oldyt-icon:32px; --oldyt-play:46px; --oldyt-mute-icon:24px; }
    .html5-video-player[data-oldyt-dom].ytp-embed { --oldyt-height:40px; --oldyt-button:40px; --oldyt-icon:40px; --oldyt-mute-icon:40px; }
    .html5-video-player[data-oldyt-dom] .ytp-chrome-bottom {
      height:var(--oldyt-height)!important; padding-top:3px!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-chrome-controls {
      height:var(--oldyt-height)!important; line-height:var(--oldyt-height)!important;
      display:flex; align-items:center;
    }
    .html5-video-player[data-oldyt-dom] .ytp-left-controls {
      display:flex!important; flex:1 1 auto!important; min-width:0!important;
      height:100%!important; align-items:center!important; overflow:hidden!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-right-controls {
      display:flex!important; flex:0 0 auto!important; align-items:center!important;
      height:100%!important; padding:0!important; margin:0!important;
    }
    /* Keep these native groups in place: delegated handlers may live on them. */
    .html5-video-player[data-oldyt-dom] .ytp-right-controls-left,
    .html5-video-player[data-oldyt-dom] .ytp-right-controls-right {
      display:flex!important; align-items:center!important; height:100%!important;
      width:auto!important; max-width:none!important; overflow:visible!important;
      opacity:1!important; visibility:visible!important; transform:none!important;
      padding:0!important; margin:0!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-expand-right-bottom-section-button { display:none!important; }
    .html5-video-player[data-oldyt-dom] .ytp-right-controls-left:after { display:none!important; }
    .html5-video-player[data-oldyt-dom] .ytp-chrome-controls .ytp-button,
    .html5-video-player[data-oldyt-dom] .ytp-volume-area,
    .html5-video-player[data-oldyt-dom] .ytp-mute-button,
    .html5-video-player[data-oldyt-dom] .ytp-time-wrapper,
    .html5-video-player[data-oldyt-dom] .ytp-right-controls {
      background:transparent!important; border-radius:0!important;
      backdrop-filter:none!important; -webkit-backdrop-filter:none!important;
      box-shadow:none!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-chrome-controls .ytp-button {
      position:relative!important; flex-shrink:0!important;
      width:var(--oldyt-button)!important; height:100%!important;
      min-width:0!important; margin:0!important; padding:0!important;
      opacity:.9!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-chrome-controls .ytp-button:not([disabled]):not([aria-disabled=true]):hover,
    .html5-video-player[data-oldyt-dom] .ytp-chrome-controls .ytp-button[aria-expanded=true],
    .html5-video-player[data-oldyt-dom] .ytp-chrome-controls .ytp-button[aria-pressed=true] {
      opacity:1!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-chrome-controls .ytp-play-button {
      width:var(--oldyt-play)!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-chrome-controls .ytp-button:before,
    .html5-video-player[data-oldyt-dom] .ytp-volume-area:after,
    .html5-video-player[data-oldyt-dom] .ytp-time-wrapper:after,
    .html5-video-player[data-oldyt-dom] .ytp-chapter-title:after,
    .html5-video-player[data-oldyt-dom] .ytp-play-button:after,
    .html5-video-player[data-oldyt-dom] .ytp-next-button:after,
    .html5-video-player[data-oldyt-dom] .ytp-prev-button:after { display:none!important; }
    .html5-video-player[data-oldyt-dom] .ytp-chrome-controls .ytp-button svg {
      padding:0!important; filter:none!important;
    }
    .html5-video-player[data-oldyt-dom] [data-oldyt-icon] svg:not(.oldyt-classic-svg) { opacity:0!important; }
    .html5-video-player[data-oldyt-dom] .oldyt-classic-icon {
      position:absolute!important; inset:0!important; display:flex!important;
      align-items:center!important; justify-content:center!important; pointer-events:none!important;
    }
    .html5-video-player[data-oldyt-dom] .oldyt-classic-icon .oldyt-classic-svg {
      width:var(--oldyt-icon)!important; height:var(--oldyt-height)!important; max-width:none!important;
      fill:#fff!important; opacity:1!important; padding:0!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-play-button .oldyt-classic-svg {
      width:calc(var(--oldyt-play) - 4px)!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-mute-button .oldyt-classic-svg {
      width:var(--oldyt-mute-icon)!important; height:var(--oldyt-mute-icon)!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-volume-area {
      display:flex!important; flex:0 0 auto!important; align-items:center!important;
      height:100%!important; margin:0!important; padding:0!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-mute-button { height:100%!important; padding:0!important; }
    .html5-video-player[data-oldyt-dom] .ytp-volume-area .ytp-volume-icon.ytp-button { width:var(--oldyt-button)!important; }
    .html5-video-player[data-oldyt-dom] .ytp-volume-panel {
      height:100%!important; width:0!important; margin:0!important;
      overflow:hidden!important; transition:width .2s!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-volume-area:hover .ytp-volume-panel,
    .html5-video-player[data-oldyt-dom] .ytp-volume-area:focus-within .ytp-volume-panel,
    .html5-video-player[data-oldyt-dom] .ytp-volume-slider-active .ytp-volume-panel {
      width:52px!important; margin-right:3px!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-time-display {
      position:relative!important; inset:auto!important; transform:none!important;
      display:flex!important; align-items:center!important; align-self:center!important;
      height:var(--oldyt-height)!important; box-sizing:border-box!important;
      padding:0 5px!important; margin:0!important; line-height:normal!important;
      font-size:13px!important; font-weight:400!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-time-wrapper {
      position:relative!important; inset:auto!important; transform:none!important;
      display:flex!important; align-items:center!important;
      height:var(--oldyt-height)!important; padding:0!important; margin:0!important;
      line-height:normal!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-time-contents {
      position:relative!important; inset:auto!important; transform:none!important;
      height:auto!important; padding:0!important; margin:0!important;
      line-height:normal!important; font-size:inherit!important; font-weight:inherit!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-time-contents > span {
      vertical-align:baseline!important; line-height:normal!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-chrome-controls .ytp-chapter-title {
      display:flex!important; align-items:center!important;
      width:fit-content!important; max-width:100%!important; padding:0 2px!important;
      line-height:normal!important; font-size:13px!important; font-weight:400!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-chapter-container {
      position:relative!important; inset:auto!important; transform:none!important;
      height:var(--oldyt-height)!important; box-sizing:border-box!important;
      min-width:0!important; padding:0!important; margin:0 5px 0 0!important;
      flex:0 1 100%!important; align-self:center!important;
      line-height:normal!important; font-size:13px!important; font-weight:400!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-chapter-title-content {
      position:relative!important; inset:auto!important; transform:none!important;
      padding:0!important; margin:0!important; line-height:normal!important;
      font-size:inherit!important; font-weight:400!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-chapter-title-prefix {
      display:inline!important; padding-right:5px!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-chapter-title-chevron {
      flex:0 0 20px!important; width:20px!important; height:20px!important;
      position:relative!important; bottom:1px!important; line-height:20px!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-chapter-title-chevron svg {
      width:100%!important; height:100%!important; vertical-align:middle!important;
    }
    .html5-video-player[data-oldyt-dom].ytp-xsmall-width-mode .ytp-chapter-container {
      display:none!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-progress-bar-container {
      bottom:calc(var(--oldyt-height) - 1px)!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-play-progress,
    .html5-video-player[data-oldyt-dom] .ytp-scrubber-button {
      background:#f00!important; background-image:none!important;
    }
    .html5-video-player[data-oldyt-dom] .ytp-gradient-bottom {
      display:block!important; height:61px!important; padding:37px 0 0!important;
      background-color:transparent!important; background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAADGCAYAAAAT+OqFAAAAdklEQVQoz42QQQ7AIAgEF/T/D+kbq/RWAlnQyyazA4aoAB4FsBSA/bFjuF1EOL7VbrIrBuusmrt4ZZORfb6ehbWdnRHEIiITaEUKa5EJqUakRSaEYBJSCY2dEstQY7AuxahwXFrvZmWl2rh4JZ07z9dLtesfNj5q0FU3A5ObbwAAAABJRU5ErkJggg==)!important;
      background-repeat:repeat-x!important; background-position:bottom!important; background-size:auto!important;
    }
    .html5-video-player[data-oldyt-dom].ytp-big-mode .ytp-gradient-bottom {
      background-image:url(data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAEmCAYAAACjy/qzAAAAhklEQVQ4y52RUQ6AMAxCKd7/JJ7R6aeJAdr507TjQZqOAE4CWARwx7JE944rch/k6qOWS7bq5bh72zGF8+LTa6goJeRPgXDYNxWFfkS0QXCInLIN1GxTXA0dtS0otWJnuXJR1Y9WYP9GF1UCYRQYHRSlXMARbVO4th3sd7Y3OP5dY3Bn+SkPsGJ1+HGGVtcAAAAASUVORK5CYII=)!important;
    }
    .html5-video-player[data-oldyt-dom].ytp-autohide .ytp-gradient-bottom { opacity:0!important; }
    .html5-video-player[data-oldyt-dom].ytp-hide-controls .ytp-gradient-bottom { display:none!important; }
    .html5-video-player[data-oldyt-dom].ytp-fine-scrubbing-enable .ytp-chrome-controls { display:none!important; }
    .html5-video-player[data-oldyt-dom] .ytp-subtitles-button[aria-pressed=true]:after {
      display:block!important; background:#f00!important; width:50%!important; left:25%!important;
    }

.html5-video-player[data-oldyt-dom] .ytp-autonav-toggle-button-container{width:100%!important;height:100%!important;display:inline-block!important}
.html5-video-player[data-oldyt-dom] .ytp-autonav-toggle-button,.html5-video-player[data-oldyt-dom].ytp-small-mode .ytp-autonav-toggle-button{height:14.4px!important;width:36px!important;border-radius:14.4px!important;top:50%!important;position:relative!important;cursor:pointer!important;background-image:url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMCIgaGVpZ2h0PSIxMiIgZmlsbD0ibm9uZSI+PHBhdGggZmlsbD0iI2ZmZiIgZmlsbC1ydWxlPSJldmVub2RkIiBkPSJNMjIuNyAxMWMyLjk1IDAgNS4zLTIuMjEgNS4zLTVzLTIuMzUtNS01LjMtNUg3LjNDNC4zNSAxIDIgMy4yMSAyIDZzMi4zNSA1IDUuMyA1eiIgY2xpcC1ydWxlPSJldmVub2RkIiBvcGFjaXR5PSIuNSIvPjxwYXRoIGZpbGw9IiMwMDAiIGZpbGwtb3BhY2l0eT0iLjMiIGZpbGwtcnVsZT0iZXZlbm9kZCIgZD0iTTcuMyAxQzQuMzUgMSAyIDMuMjEgMiA2czIuMzUgNSA1LjMgNWgxNS40QTUuMTYgNS4xNiAwIDAgMCAyOCA2bC0uMDMtLjU0QTUuMTYgNS4xNiAwIDAgMCAyMi43IDF6bTE1LjQgMTFjMy40NSAwIDYuMy0yLjYgNi4zLTZzLTIuODUtNi02LjMtNkg3LjNDMy44NSAwIDEgMi42IDEgNnMyLjg1IDYgNi4zIDZ6IiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIG9wYWNpdHk9Ii41Ii8+PC9zdmc+)!important;-webkit-background-size:cover!important;background-size:cover!important;-webkit-transform:translateY(-50%)!important;-ms-transform:translateY(-50%)!important;transform:translateY(-50%)!important;-webkit-transition:all .08s cubic-bezier(.4,0,1,1)!important;transition:all .08s cubic-bezier(.4,0,1,1)!important}
.html5-video-player[data-oldyt-dom].ytp-small-mode .ytp-autonav-toggle-button,.html5-video-player[data-oldyt-dom].ytp-xsmall-width-mode .ytp-autonav-toggle-button{height:10.8px!important;width:27px!important;border-radius:10.8px!important}
.html5-video-player[data-oldyt-dom].ytp-big-mode .ytp-autonav-toggle-button{height:18px!important;width:45px!important;border-radius:18px!important}
.html5-video-player[data-oldyt-dom].ytp-embed .ytp-autonav-toggle-button{height:12px!important;width:30px!important;border-radius:12px!important}
.html5-video-player[data-oldyt-dom] .ytp-autonav-toggle-button[aria-checked=true]{background-image:url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIzMCIgaGVpZ2h0PSIxMiIgZmlsbD0ibm9uZSI+PHBhdGggZmlsbD0iI2ZmZiIgZmlsbC1ydWxlPSJldmVub2RkIiBkPSJNMjIuNyAxMWMyLjk1IDAgNS4zLTIuMjEgNS4zLTVzLTIuMzUtNS01LjMtNUg3LjNDNC4zNSAxIDIgMy4yMSAyIDZzMi4zNSA1IDUuMyA1em0tMi43LS43NXYtOC41bDYuNyA0LjI2eiIgY2xpcC1ydWxlPSJldmVub2RkIiBvcGFjaXR5PSIuNSIvPjxwYXRoIGZpbGw9IiMwMDAiIGZpbGwtb3BhY2l0eT0iLjMiIGZpbGwtcnVsZT0iZXZlbm9kZCIgZD0iTTcuMyAxQzQuMzUgMSAyIDMuMjEgMiA2czIuMzUgNSA1LjMgNWgxNS40QTUuMTYgNS4xNiAwIDAgMCAyOCA2bC0uMDMtLjU0QTUuMTYgNS4xNiAwIDAgMCAyMi43IDF6bTE1LjQgMTFjMy40NSAwIDYuMy0yLjYgNi4zLTZzLTIuODUtNi02LjMtNkg3LjNDMy44NSAwIDEgMi42IDEgNnMyLjg1IDYgNi4zIDZ6IiBjbGlwLXJ1bGU9ImV2ZW5vZGQiIG9wYWNpdHk9Ii41Ii8+PC9zdmc+)!important;-webkit-background-size:cover!important;background-size:cover!important;background-color:transparent!important;-webkit-transition:all .08s cubic-bezier(.4,0,1,1)!important;transition:all .08s cubic-bezier(.4,0,1,1)!important}
.html5-video-player[data-oldyt-dom] .ytp-autonav-toggle-button:after{content:""!important;position:absolute!important;top:0!important;left:0!important;height:20.4px!important;width:20.4px!important;border-radius:20.4px!important;margin-top:-3px!important;background-image:url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGZpbGw9Im5vbmUiIHZpZXdCb3g9IjAgMCAxNyAxNyI+PHBhdGggZmlsbD0iIzcxNzE3MSIgZmlsbC1ydWxlPSJldmVub2RkIiBkPSJNOC41IDE2YTcuNSA3LjUgMCAxIDAgMC0xNSA3LjUgNy41IDAgMCAwIDAgMTUiIGNsaXAtcnVsZT0iZXZlbm9kZCIvPjxwYXRoIGZpbGw9IiMwMDAiIGZpbGwtb3BhY2l0eT0iLjE1IiBmaWxsLXJ1bGU9ImV2ZW5vZGQiIGQ9Ik0xNyA4LjVhOC41IDguNSAwIDEgMS0xNyAwIDguNSA4LjUgMCAwIDEgMTcgMG0tMSAwYTcuNSA3LjUgMCAxIDEtMTUgMCA3LjUgNy41IDAgMCAxIDE1IDAiIGNsaXAtcnVsZT0iZXZlbm9kZCIvPjxwYXRoIGZpbGw9IiNmZmYiIGQ9Ik01LjUgMTJoMlY1aC0yem00LTd2N2gyVjV6Ii8+PC9zdmc+)!important;-webkit-background-size:cover!important;background-size:cover!important;-webkit-transition:all .08s cubic-bezier(.4,0,1,1)!important;transition:all .08s cubic-bezier(.4,0,1,1)!important}
.html5-video-player[data-oldyt-dom].ytp-small-mode .ytp-autonav-toggle-button:after{left:-2px!important;height:15.3px!important;width:15.3px!important;border-radius:15.3px!important;margin-top:-2.25px!important}
.html5-video-player[data-oldyt-dom].ytp-big-mode .ytp-autonav-toggle-button:after{left:0!important;height:25.5px!important;width:25.5px!important;border-radius:25.5px!important;margin-top:-3.75px!important}
.html5-video-player[data-oldyt-dom].ytp-embed .ytp-autonav-toggle-button:after{left:0!important;height:17px!important;width:17px!important;border-radius:17px!important;margin-top:-2.5px!important}
.html5-video-player[data-oldyt-dom] .ytp-autonav-toggle-button[aria-checked=true]:after{background-image:url(data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIGZpbGw9Im5vbmUiIHZpZXdCb3g9IjAgMCAxNyAxNyI+PHBhdGggZmlsbD0iIzAwMCIgZmlsbC1vcGFjaXR5PSIuMTUiIGZpbGwtcnVsZT0iZXZlbm9kZCIgZD0iTTE3IDguNWE4LjUgOC41IDAgMSAxLTE3IDAgOC41IDguNSAwIDAgMSAxNyAwbS01IDBMNi41IDV2N3ptLTEuODYgMEw3LjUgNi44MnYzLjM2ek04LjUgMTZhNy41IDcuNSAwIDEgMCAwLTE1IDcuNSA3LjUgMCAwIDAgMCAxNSIgY2xpcC1ydWxlPSJldmVub2RkIi8+PHBhdGggZmlsbD0iI2ZmZiIgZmlsbC1ydWxlPSJldmVub2RkIiBkPSJNMTYgOC41YTcuNSA3LjUgMCAxIDEtMTUgMCA3LjUgNy41IDAgMCAxIDE1IDBtLTQgMEw2LjUgMTJWNXoiIGNsaXAtcnVsZT0iZXZlbm9kZCIvPjwvc3ZnPg==)!important;left:1px!important;-webkit-background-size:cover!important;background-size:cover!important;background-color:transparent!important;-webkit-transform:translateX(15.6px)!important;-ms-transform:translateX(15.6px)!important;transform:translateX(15.6px)!important}
.html5-video-player[data-oldyt-dom].ytp-small-mode .ytp-autonav-toggle-button[aria-checked=true]:after{-webkit-transform:translateX(11.7px)!important;-ms-transform:translateX(11.7px)!important;transform:translateX(11.7px)!important}
.html5-video-player[data-oldyt-dom].ytp-big-mode .ytp-autonav-toggle-button[aria-checked=true]:after{-webkit-transform:translateX(19.5px)!important;-ms-transform:translateX(19.5px)!important;transform:translateX(19.5px)!important}
.html5-video-player[data-oldyt-dom].ytp-embed .ytp-autonav-toggle-button[aria-checked=true]:after{-webkit-transform:translateX(13px)!important;-ms-transform:translateX(13px)!important;transform:translateX(13px)!important}

    /* Classic switch artwork and geometry, independent of modern icon classes. */
    .html5-video-player[data-oldyt-dom] .ytp-autonav-toggle-button-container {display:flex!important;align-items:center!important;justify-content:center!important;vertical-align:middle!important;line-height:normal!important;}
    .html5-video-player[data-oldyt-dom] .ytp-autonav-toggle-button {top:auto!important;margin:0!important;transform:none!important;transition:none!important;}
    .html5-video-player[data-oldyt-dom] .ytp-autonav-toggle-button:after {margin-left:0!important;margin-right:0!important;background-color:transparent!important;background-position:0 0!important;background-repeat:no-repeat!important;}
  `;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = configuredControlCSS(css) + feedbackCSS() + seekbarCSS() + tooltipCSS() + heatmapCSS();
  (document.head || document.documentElement).append(style);

  const players = new Map();
  function getProgressBar(player) {
    // Some players keep a hidden secondary/miniplayer bar before the watch controls.
    // DOM order does not identify which bar is currently driving seek feedback.
    const main = player.querySelector('.ytp-chrome-bottom .ytp-progress-bar-container');
    const secondary = player.querySelector(':scope > .ytp-progress-bar-container');
    return player.classList.contains('ytp-player-minimized') ? secondary || main : main || secondary;
  }
  function mark(player, name, enabled, value = '') {
    const attr = `data-oldyt-${name}`;
    if (enabled && player.getAttribute(attr) !== value) player.setAttribute(attr, value);
    else if (!enabled && player.hasAttribute(attr)) player.removeAttribute(attr);
  }
  function configuredControlCSS(source) {
    // Retarget whole rule groups so each option also works without the control layout.
    return source.replace(/([^{}]+)\{([^{}]*)\}/g, (rule, selectors, body) => {
      let feature = 'controls';
      if (selectors.includes('.ytp-play-progress') || selectors.includes('.ytp-scrubber-button')) feature = 'red-progress';
      if (selectors.includes('.ytp-gradient-bottom')) feature = 'gradient';
      if (selectors.includes('.ytp-autonav-toggle-button')) feature = 'autoplay';
      return selectors.replaceAll('[data-oldyt-dom]', `[data-oldyt-${feature}]`) + '{' + body + '}';
    });
  }
  function seekbarCSS() {
    const hover = Math.max(1, Number(ADVANCED.seekbarHoverHeight) || 5);
    const idle = Math.min(hover, Math.max(1, Number(ADVANCED.seekbarIdleHeight) || 3));
    const dot = Math.max(4, Number(ADVANCED.seekbarScrubberSize) || 13);
    const chapterScale = Math.max(1, Number(ADVANCED.seekbarChapterHoverScale) || 1.8);
    return `
      .html5-video-player[data-oldyt-seekbar] {--oldyt-track-height:${hover}px;--oldyt-dot:${dot}px;--oldyt-track-scale:${idle / hover};}
      .html5-video-player[data-oldyt-seekbar].ytp-big-mode {--oldyt-track-height:${hover * 1.6}px;--oldyt-dot:${dot * 20 / 13}px;--oldyt-track-scale:${idle / hover * 25 / 24};}
      .html5-video-player[data-oldyt-seekbar] .ytp-progress-bar-container {height:var(--oldyt-track-height)!important;}
      .html5-video-player[data-oldyt-seekbar] .ytp-progress-list {
        background:rgba(255,255,255,.2)!important;background-blend-mode:normal!important;
        overflow:visible!important;border-radius:0!important;transform:scaleY(var(--oldyt-track-scale))!important;
        transition:transform .1s cubic-bezier(.4,0,1,1)!important;
      }
      .html5-video-player[data-oldyt-seekbar] .ytp-progress-bar-container:hover:not([aria-disabled=true]) .ytp-progress-list,
      .html5-video-player[data-oldyt-seekbar] .ytp-drag .ytp-progress-list,
      .html5-video-player[data-oldyt-seekbar].ytp-touch-mode .ytp-progress-list {transform:none!important;}
      .html5-video-player[data-oldyt-seekbar] .ytp-exp-chapter-hover-container:hover,
      .html5-video-player[data-oldyt-seekbar] .ytp-progress-bar-container:hover:not([aria-disabled=true]) .ytp-exp-chapter-hover-effect,
      .html5-video-player[data-oldyt-seekbar] .ytp-drag .ytp-exp-chapter-hover-effect,
      .html5-video-player[data-oldyt-seekbar] .ytp-progress-bar-container:hover:not([aria-disabled=true]).ytp-timed-markers-enabled .ytp-progress-list {
        transform:scaleY(${chapterScale})!important;
      }
      .html5-video-player[data-oldyt-seekbar] .ytp-scrubber-container:not(.ytp-decorated-scrubber-container) {
        top:calc((var(--oldyt-track-height) - var(--oldyt-dot)) / 2)!important;left:calc(var(--oldyt-dot) / -2)!important;
      }
      .html5-video-player[data-oldyt-seekbar] .ytp-scrubber-container {
        transition:none!important;--unified-seek-scrubber-transition-duration-s:0s!important;
      }
      .html5-video-player[data-oldyt-seekbar] .ytp-scrubber-container:not(.ytp-decorated-scrubber-container) .ytp-scrubber-button {
        width:var(--oldyt-dot)!important;height:var(--oldyt-dot)!important;border-radius:50%!important;
        transform:none!important;transition:transform .1s cubic-bezier(.4,0,1,1)!important;
      }
      .html5-video-player[data-oldyt-seekbar] .ytp-scrubber-button.ytp-hide-scrubber-button {transform:scale(0)!important;}
      .html5-video-player[data-oldyt-seekbar] .ytp-progress-bar-container:hover:not([aria-disabled=true]) .ytp-scrubber-button,
      .html5-video-player[data-oldyt-seekbar] .ytp-drag .ytp-scrubber-button {transform:none!important;}
      .html5-video-player[data-oldyt-seekbar] .ytp-progress-bar-container:hover .ytp-timed-markers-container {transform:none!important;}
      .html5-video-player[data-oldyt-preview] .ytp-tooltip[data-oldyt-preview-size] {
        top:auto!important;bottom:calc(var(--oldyt-preview-bar-bottom,48px) + 48px)!important;
        padding:2px!important;border-radius:8px!important;background:#fff!important;
        backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
        font-family:inherit!important;font-weight:500!important;
      }
      .html5-video-player[data-oldyt-preview] .ytp-tooltip[data-oldyt-preview-size] .ytp-tooltip-bg {
        width:var(--oldyt-preview-width)!important;height:var(--oldyt-preview-height)!important;
        background-size:var(--oldyt-preview-bg-size)!important;background-position:var(--oldyt-preview-bg-position)!important;
        border-radius:8px!important;margin:0!important;
      }
      .html5-video-player[data-oldyt-preview] .ytp-tooltip[data-oldyt-preview-size] .ytp-tooltip-text-wrapper {
        width:100%!important;bottom:0!important;background:transparent!important;
        backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
      }
      .html5-video-player[data-oldyt-preview] .ytp-tooltip[data-oldyt-preview-size] .ytp-tooltip-progress-bar-pill,
      .html5-video-player[data-oldyt-preview] .ytp-tooltip[data-oldyt-preview-size] .ytp-tooltip-bottom-text,
      .html5-video-player[data-oldyt-preview] .ytp-tooltip[data-oldyt-preview-size] .ytp-tooltip-title {display:none!important;}
      .html5-video-player[data-oldyt-preview] .ytp-tooltip[data-oldyt-preview-size] .ytp-tooltip-edu {
        bottom:calc(var(--oldyt-preview-height) + 5px)!important;
      }
      .html5-video-player[data-oldyt-preview] .oldyt-preview-caption {
        position:absolute;top:calc(100% + 8px);left:-50%;width:200%;text-align:center;
        font:inherit!important;color:inherit;text-shadow:0 0 4px rgba(0,0,0,.75);
        letter-spacing:normal!important;
      }
      .html5-video-player[data-oldyt-preview] .oldyt-preview-caption > div {
        overflow:hidden;white-space:nowrap;text-overflow:ellipsis;
        font:inherit!important;letter-spacing:normal!important;font-variant-numeric:normal!important;
      }
      .html5-video-player[data-oldyt-preview] .oldyt-preview-caption > div:empty {display:none;}
    `;
  }
  function tooltipCSS() {
    const fullscreenScale = Math.min(1.5, Math.max(0.75, Number(ADVANCED.fullscreenIconScale) || 1.08));
    return `
      .html5-video-player[data-oldyt-controls] .ytp-fullscreen-button .oldyt-classic-svg {
        display:block!important;flex:0 0 auto!important;transform:none!important;
        width:calc(var(--oldyt-icon) * ${fullscreenScale})!important;
        height:calc(var(--oldyt-icon) * ${fullscreenScale})!important;
      }
      .html5-video-player[data-oldyt-hide-fullscreen-actions] .ytp-fullscreen-quick-actions {display:none!important;}
      .html5-video-player[data-oldyt-tooltips] .ytp-tooltip[data-oldyt-button-tooltip] {
        font-family:inherit!important;font-size:118%!important;font-weight:500!important;line-height:15px!important;
        background:transparent!important;border:0!important;padding:0!important;
        backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
      }
      .html5-video-player[data-oldyt-tooltips].ytp-big-mode .ytp-tooltip[data-oldyt-button-tooltip] {line-height:22px!important;}
      .html5-video-player[data-oldyt-tooltips] .ytp-tooltip[data-oldyt-button-tooltip] .ytp-tooltip-text-wrapper {
        font:inherit!important;
        background:transparent!important;border-radius:3px!important;
        backdrop-filter:none!important;-webkit-backdrop-filter:none!important;text-shadow:none!important;
      }
      .html5-video-player[data-oldyt-tooltips] .ytp-tooltip[data-oldyt-button-tooltip] .ytp-tooltip-bottom-text {
        font:inherit!important;
        display:block!important;padding:5px 9px!important;background:rgba(28,28,28,.9)!important;
        border-radius:4px!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;text-shadow:none!important;
      }
      .html5-video-player[data-oldyt-tooltips] .ytp-tooltip[data-oldyt-button-tooltip] .ytp-tooltip-keyboard-shortcut,
      .html5-video-player[data-oldyt-tooltips] .ytp-tooltip[data-oldyt-button-tooltip] .ytp-tooltip-text {display:none!important;}
      .html5-video-player[data-oldyt-tooltips] .oldyt-tooltip-label {font:inherit!important;letter-spacing:normal!important;}
      .html5-video-player[data-oldyt-tooltips] .ytp-tooltip[data-oldyt-button-tooltip].ytp-tooltip-image-enabled .ytp-tooltip-bottom-text {padding-left:34px!important;}
    `;
  }
  function heatmapCSS() {
    const height = Math.max(10, Number(ADVANCED.heatmapHeight) || 40);
    return `
      .html5-video-player[data-oldyt-heatmap] {--oldyt-heatmap-height:${height}px;}
      .html5-video-player[data-oldyt-heatmap].ytp-big-mode {--oldyt-heatmap-height:${height * 1.5}px;}
      .html5-video-player[data-oldyt-heatmap] .ytp-heat-map-container {
        height:var(--oldyt-heatmap-height)!important;bottom:var(--oldyt-track-height,5px)!important;
        margin-bottom:0!important;pointer-events:none!important;
        transition:opacity .2s cubic-bezier(0,0,.2,1),bottom .1s cubic-bezier(0,0,.2,1)!important;
      }
      .html5-video-player[data-oldyt-heatmap] .ytp-heat-map-chapter svg {
        height:var(--oldyt-heatmap-height)!important;
      }
      /* Restyle the live path itself so replay data, chapters and updates remain native.
         The original graph used a solid white fill at 40% opacity, without a stroke. */
      .html5-video-player[data-oldyt-heatmap] .ytp-modern-heat-map {
        fill:#fff!important;fill-opacity:.4!important;stroke:none!important;stroke-opacity:0!important;filter:none!important;
      }
      .html5-video-player[data-oldyt-heatmap] .ytp-heat-map-graph {
        fill:#fff!important;fill-opacity:.4!important;stroke:none!important;
      }
      .html5-video-player[data-oldyt-heatmap] .ytp-heat-map-chapter.ytp-heatmap-hover {
        bottom:2px!important;transition:bottom .1s cubic-bezier(0,0,.2,1)!important;
      }
      .html5-video-player[data-oldyt-heatmap].ytp-big-mode .ytp-heat-map-chapter.ytp-heatmap-hover {bottom:3px!important;}
    `;
  }
  function restoreTooltips(player) {
    mark(player, 'tooltips', CONFIG.classicTooltips);
    mark(player, 'hide-fullscreen-actions', CONFIG.hideFullscreenActions);
    for (const tooltip of player.querySelectorAll('.ytp-tooltip')) {
      const enabled = CONFIG.classicTooltips && !tooltip.matches('.ytp-preview,.ytp-tooltip-progress-bar-style');
      mark(tooltip, 'button-tooltip', enabled);
      let label = tooltip.querySelector('.oldyt-tooltip-label');
      if (!enabled) { label?.remove(); continue; }
      const bottom = tooltip.querySelector('.ytp-tooltip-bottom-text');
      if (!bottom) continue;
      if (!label) {
        label = document.createElement('span');label.className = 'oldyt-tooltip-label';label.setAttribute('aria-hidden', 'true');
        bottom.append(label);
      }
      const text = bottom.querySelector('.ytp-tooltip-text')?.textContent || '';
      const shortcut = bottom.querySelector('.ytp-tooltip-keyboard-shortcut')?.textContent.trim().toLowerCase() || '';
      const value = shortcut && !text.trim().endsWith(')') ? `${text} (${shortcut})` : text;
      if (label.textContent !== value) label.textContent = value;
    }
  }
  function restoreSeekPreview(player) {
    mark(player, 'seekbar', CONFIG.classicSeekbar);
    mark(player, 'preview', CONFIG.classicSeekPreview);
    if (!CONFIG.classicSeekPreview) return;
    for (const tooltip of player.querySelectorAll('.ytp-tooltip')) {
      const bg = tooltip.querySelector('.ytp-tooltip-bg');
      const nativeWidth = parseFloat(bg?.style.width);
      const nativeHeight = parseFloat(bg?.style.height);
      const size = bg?.style.backgroundSize.match(/^([\d.]+)px\s+([\d.]+)px$/);
      const position = bg?.style.backgroundPosition.match(/^(-?[\d.]+)px\s+(-?[\d.]+)px$/);
      const isSeek = tooltip.matches('.ytp-preview:not(.ytp-text-detail)') &&
        !player.matches('.ytp-player-minimized,.ytp-inline-preview-mode') && nativeWidth > 0 && nativeHeight > 0 && size;
      mark(tooltip, 'preview-size', isSeek);
      if (!isSeek) { tooltip.querySelector('.oldyt-preview-caption')?.remove(); continue; }
      const width = Math.max(80, Number(ADVANCED.seekPreviewWidth) || 160) * (player.classList.contains('ytp-big-mode') ? 1.5 : 1);
      const ratio = width / nativeWidth;
      const height = nativeHeight * ratio;
      const bar = getProgressBar(player);
      const bottom = bar ? parseFloat(getComputedStyle(bar).bottom) : 48;
      const vars = {
        '--oldyt-preview-width': `${width}px`, '--oldyt-preview-height': `${height}px`,
        '--oldyt-preview-bg-size': `${Number(size[1]) * ratio}px ${Number(size[2]) * ratio}px`,
        '--oldyt-preview-bg-position': position ? `${Number(position[1]) * ratio}px ${Number(position[2]) * ratio}px` : bg.style.backgroundPosition || '0px 0px',
        '--oldyt-preview-bar-bottom': `${Number.isFinite(bottom) ? bottom : 48}px`,
      };
      for (const [name, value] of Object.entries(vars)) {
        if (tooltip.style.getPropertyValue(name) !== value) tooltip.style.setProperty(name, value);
      }
      let caption = tooltip.querySelector(':scope > .oldyt-preview-caption');
      if (!caption) {
        caption = document.createElement('div'); caption.className = 'oldyt-preview-caption';
        caption.setAttribute('aria-hidden', 'true'); caption.append(document.createElement('div'), document.createElement('div'));
        tooltip.append(caption);
      }
      const title = tooltip.querySelector('.ytp-tooltip-progress-bar-pill-title')?.textContent || tooltip.querySelector('.ytp-tooltip-title > span')?.textContent || '';
      const time = tooltip.querySelector('.ytp-tooltip-progress-bar-pill-time-stamp')?.textContent || tooltip.querySelector('.ytp-tooltip-text')?.textContent || '';
      if (caption.children[0].textContent !== title) caption.children[0].textContent = title;
      if (caption.children[1].textContent !== time) caption.children[1].textContent = time;
    }
  }
  function feedbackCSS() {
    const duration = Math.max(100, Number(ADVANCED.feedbackDurationMs) || 500);
    const scale = Math.max(1, Number(ADVANCED.feedbackScale) || 2);
    const seekSize = Math.max(64, Number(ADVANCED.seekCircleSize) || 110);
    const seekInset = Math.min(40, Math.max(5, Number(ADVANCED.seekSideInsetPercent) || 15));
    const opacity = Number(ADVANCED.seekBackgroundOpacity);
    const seekOpacity = Number.isFinite(opacity) ? Math.min(1, Math.max(0, opacity)) : 0.4;
    return `
      @keyframes oldyt-feedback-fade {from {opacity:1;transform:scale(1)} to {opacity:0;transform:scale(${scale})}}
      .html5-video-player[data-oldyt-playback] .ytp-bezel {
        width:52px!important;height:52px!important;margin-left:-26px!important;margin-top:-26px!important;
        background:rgba(0,0,0,.5)!important;border-radius:50%!important;
        backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
        animation:oldyt-feedback-fade ${duration}ms linear forwards!important;
      }
      .html5-video-player[data-oldyt-playback].ytp-big-mode .ytp-bezel {
        width:78px!important;height:78px!important;margin-left:-39px!important;margin-top:-39px!important;
      }
      .html5-video-player[data-oldyt-playback] .ytp-bezel-icon {
        position:relative!important;width:40px!important;height:40px!important;margin:6px!important;
      }
      .html5-video-player[data-oldyt-playback].ytp-big-mode .ytp-bezel-icon {
        width:54px!important;height:54px!important;margin:12px!important;
      }
      .html5-video-player[data-oldyt-playback] .ytp-bezel-icon[data-oldyt-icon] > svg {opacity:0!important;}
      .html5-video-player[data-oldyt-playback] .ytp-bezel-icon .oldyt-classic-icon {
        position:absolute!important;inset:0!important;pointer-events:none!important;
      }
      .html5-video-player[data-oldyt-playback] .ytp-bezel-icon .oldyt-classic-svg {
        width:100%!important;height:100%!important;fill:#fff!important;
      }
      .html5-video-player[data-oldyt-playback] .ytp-bezel-text-wrapper {animation:none!important;}
      .html5-video-player[data-oldyt-playback] .ytp-bezel-text {
        background:rgba(0,0,0,.5)!important;border-radius:3px!important;
        backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
        padding:10px 20px!important;font-size:175%!important;
      }
      .html5-video-player[data-oldyt-seek=arrows] .ytp-seek-overlay-duration {
        display:none!important;
      }
      .html5-video-player[data-oldyt-seek=arrows] .ytp-seek-overlay-arrow {display:none!important;}
      /* Keep the bubble measurable: YouTube uses its size for native seek timing. */
      .html5-video-player[data-oldyt-hide-seekbar-bubble] .ytp-unified-seek-wrapper {
        opacity:0!important;transition:none!important;pointer-events:none!important;
      }
      .html5-video-player[data-oldyt-hide-seekbar-bubble].ytp-unified-seek-active .ytp-scrubber-button {
        background-color:var(--yt-spec-static-brand-red,#f03)!important;
      }
      .html5-video-player[data-oldyt-hide-seekbar-bubble][data-oldyt-red-progress].ytp-unified-seek-active .ytp-scrubber-button {
        background-color:#f00!important;
      }
      .html5-video-player .oldyt-unified-seek-overlay {
        position:absolute;inset:0;z-index:19;pointer-events:none;display:none;direction:ltr;
      }
      .html5-video-player[data-oldyt-unified-feedback] .oldyt-unified-seek-overlay {display:block;}
      .html5-video-player[data-oldyt-unified-feedback=back] .oldyt-unified-seek-overlay .ytp-seek-overlay-animation-back,
      .html5-video-player[data-oldyt-unified-feedback=forward] .oldyt-unified-seek-overlay .ytp-seek-overlay-animation-forward {opacity:1;}
      .html5-video-player[data-oldyt-unified-feedback] > .ytp-seek-overlay .ytp-seek-overlay-animation {visibility:hidden!important;}
      .html5-video-player[data-oldyt-unified-feedback].ytp-unified-seek-hide-controls .ytp-chrome-controls {
        opacity:1!important;pointer-events:auto!important;
      }
      .html5-video-player .oldyt-speed-feedback {
        position:absolute;top:0;left:0;right:0;z-index:19;text-align:center;pointer-events:none;display:none;
      }
      .html5-video-player[data-oldyt-speed-hold] .oldyt-speed-feedback {display:block;}
      .html5-video-player[data-oldyt-speed-hold] .oldyt-speed-feedback .ytp-speedmaster-user-edu {
        background:rgba(0,0,0,.6)!important;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
      }
      .html5-video-player[data-oldyt-speed-hold] .ytp-chrome-bottom,
      .html5-video-player[data-oldyt-speed-hold] .ytp-gradient-bottom,
      .html5-video-player[data-oldyt-speed-hold] .ytp-chrome-top,
      .html5-video-player[data-oldyt-speed-hold] .ytp-chrome-top-buttons {
        opacity:0!important;pointer-events:none!important;
      }
      .html5-video-player[data-oldyt-seek=arrows] .ytp-seek-overlay-animation {
        width:${seekSize}px!important;height:${seekSize}px!important;box-sizing:border-box!important;
        border-radius:50%!important;background:rgba(0,0,0,${seekOpacity})!important;
        flex-direction:column!important;justify-content:center!important;gap:8px!important;
        align-items:center!important;padding:0!important;margin:0!important;
        top:50%!important;transform:translateY(-50%)!important;
        text-align:center!important;pointer-events:none!important;
      }
      .html5-video-player[data-oldyt-seek=arrows] .ytp-seek-overlay-animation-back {left:max(8px,calc(${seekInset}% - ${seekSize / 2}px))!important;right:auto!important;}
      .html5-video-player[data-oldyt-seek=arrows] .ytp-seek-overlay-animation-forward {right:max(8px,calc(${seekInset}% - ${seekSize / 2}px))!important;left:auto!important;}
      .html5-video-player[data-oldyt-seek] .oldyt-seek-circle {
        width:53px;height:14px;display:flex;align-items:center;justify-content:center;
        flex:0 0 14px;margin:0;padding:0;pointer-events:none;order:-1;
      }
      .html5-video-player[data-oldyt-seek] .oldyt-seek-circle svg {display:block;width:53px;height:14px;fill:#ddd;}
      .html5-video-player[data-oldyt-seek] .oldyt-seek-circle path {animation:oldyt-arrow-pulse 1.2s linear infinite;}
      .html5-video-player[data-oldyt-seek] .oldyt-seek-circle path:nth-child(2) {animation-delay:200ms;}
      .html5-video-player[data-oldyt-seek] .oldyt-seek-circle path:nth-child(3) {animation-delay:400ms;}
      @keyframes oldyt-arrow-pulse {0%,100% {opacity:0} 17% {opacity:.9} 33% {opacity:.6} 50%,67%,83% {opacity:.3}}
      .html5-video-player[data-oldyt-seek] .oldyt-seek-label {
        color:#ddd;font:500 12px/14px Arial,sans-serif;text-shadow:none;white-space:nowrap;
        display:block;position:static;margin:0;padding:0;text-align:center;
        transform:none;flex:0 0 auto;
      }
      .html5-video-player[data-oldyt-seek=arrows] .ytp-doubletap-ripple {display:none!important;}
      /* Center the legacy circle and its content on the same coordinates.
         Only time-seeking is restyled; chapter navigation retains its native layout. */
      .html5-video-player[data-oldyt-seek=arrows] .ytp-time-seeking .ytp-doubletap-static-circle {
        display:block!important;width:${seekSize}px!important;height:${seekSize}px!important;
        background:rgba(0,0,0,${seekOpacity})!important;top:50%!important;
        transform:translate(-50%,-50%)!important;margin:0!important;right:auto!important;
      }
      .html5-video-player[data-oldyt-seek=arrows] .ytp-time-seeking .ytp-doubletap-seek-info-container {
        position:absolute!important;top:50%!important;right:auto!important;
        width:${seekSize}px!important;height:${seekSize}px!important;
        transform:translate(-50%,-50%)!important;margin:0!important;padding:0!important;
        display:flex!important;flex-direction:column!important;justify-content:center!important;align-items:center!important;
        gap:8px!important;text-align:center!important;line-height:14px!important;
      }
      .html5-video-player[data-oldyt-seek=arrows] .ytp-time-seeking[data-side=back] .ytp-doubletap-static-circle,
      .html5-video-player[data-oldyt-seek=arrows] .ytp-time-seeking[data-side=back] .ytp-doubletap-seek-info-container {
        left:max(${seekSize / 2 + 8}px,${seekInset}%)!important;
      }
      .html5-video-player[data-oldyt-seek=arrows] .ytp-time-seeking[data-side=forward] .ytp-doubletap-static-circle,
      .html5-video-player[data-oldyt-seek=arrows] .ytp-time-seeking[data-side=forward] .ytp-doubletap-seek-info-container {
        left:min(calc(100% - ${seekSize / 2 + 8}px),${100 - seekInset}%)!important;
      }
      .html5-video-player[data-oldyt-seek=arrows] .ytp-time-seeking .ytp-doubletap-arrows-container {
        width:63px!important;height:14px!important;display:flex!important;align-items:center!important;
        flex:0 0 14px!important;margin:0!important;padding:0!important;
      }
      .html5-video-player[data-oldyt-seek=arrows] .ytp-time-seeking[data-side=forward] .ytp-doubletap-arrows-container {transform:translateX(5px)!important;}
      .html5-video-player[data-oldyt-seek=arrows] .ytp-time-seeking[data-side=back] .ytp-doubletap-arrows-container {transform:translateX(-5px)!important;}
      .html5-video-player[data-oldyt-seek=arrows] .ytp-time-seeking .ytp-doubletap-tooltip,
      .html5-video-player[data-oldyt-seek=arrows] .ytp-time-seeking .ytp-doubletap-tooltip-label {
        margin:0!important;padding:0!important;text-align:center!important;font:500 12px/14px Arial,sans-serif!important;
      }
      .html5-video-player[data-oldyt-seek=arrows] .ytp-doubletap-base-arrow {
        border:10px solid transparent!important;border-top-width:7px!important;border-bottom-width:7px!important;
      }
      .html5-video-player[data-oldyt-seek=arrows] [data-side=forward] .ytp-doubletap-base-arrow {border-left:11px solid #ddd!important;}
      .html5-video-player[data-oldyt-seek=arrows] [data-side=back] .ytp-doubletap-base-arrow {border-right:11px solid #ddd!important;}
      .html5-video-player[data-oldyt-seek-seconds=off] .oldyt-seek-label,
      .html5-video-player[data-oldyt-seek-seconds=off] .ytp-seek-overlay-duration,
      .html5-video-player[data-oldyt-seek-seconds=off] .ytp-doubletap-tooltip-label {display:none!important;}
      @media (prefers-reduced-motion:reduce) {
        .html5-video-player[data-oldyt-playback] .ytp-bezel {animation:oldyt-feedback-opacity ${duration}ms linear forwards!important;}
        .html5-video-player[data-oldyt-seek] .oldyt-seek-circle path {animation:none!important;}
      }
      @keyframes oldyt-feedback-opacity {from {opacity:1} to {opacity:0}}
    `;
  }
  function restoreFeedback(player) {
    mark(player, 'playback', CONFIG.classicPlaybackFeedback);
    mark(player, 'seek', CONFIG.classicSeekFeedback, CONFIG.seekStyle === 'native' ? 'native' : 'arrows');
    mark(player, 'seek-seconds', CONFIG.classicSeekFeedback, CONFIG.showSeekSeconds ? 'on' : 'off');
    restoreUnifiedSeekFeedback(player);
    if (CONFIG.classicPlaybackFeedback) {
      for (const bezel of player.querySelectorAll('.ytp-bezel')) {
        const target = bezel.querySelector('.ytp-bezel-icon');
        const native = target?.querySelector(':scope > svg');
        if (!native) continue;
        const paths = [...native.querySelectorAll('path')].filter(path => !path.closest('defs')).map(path => path.getAttribute('d') || '');
        const label = (bezel.getAttribute('aria-label') || '').toLowerCase();
        // The popup's volume SVGs have no speaker class. Prefer exact shape matches,
        // then the native feedback labels (not the separate video mute state).
        let key = FEEDBACK_SHAPES.get(feedbackShapeKey(paths));
        const volumeLabel = label.match(/^(\d+(?:\.\d+)?)volume$/);
        if (!key && label === 'muted') key = 'muted';
        if (!key && volumeLabel) key = Number(volumeLabel[1]) === 0 ? 'muted' : 'volume';
        if (!key && (native.matches('.ytp-subtitles-button-icon') || native.querySelector('.ytp-subtitles-button-icon') || /subtitles|closed captions/.test(label))) key = 'subtitles';
        if (!key && /^(play|pause|replay)$/.test(label)) key = label;
        if (!key && label === 'stop playback') key = 'stop';
        if (!key && label === 'previous') key = 'prev';
        if (!key && label === 'next') key = 'next';
        if (!key && native.querySelector('.ytp-svg-volume-animation-speaker')) {
          const video = player.querySelector('video');
          key = video?.muted || video?.volume === 0 ? 'muted' : 'volume';
        }
        if (key) setIcon(target, key);
        else if (target.hasAttribute('data-oldyt-icon')) {
          // Unknown feedback (e.g. a new copy/share confirmation): retain its native icon.
          target.removeAttribute('data-oldyt-icon');
          target.querySelector(':scope > .oldyt-classic-icon')?.remove();
        }
      }
    }
    if (CONFIG.classicSeekFeedback && CONFIG.seekStyle !== 'native') {
      for (const overlay of player.querySelectorAll('.ytp-seek-overlay-animation')) {
        if (!overlay.querySelector(':scope > .oldyt-seek-circle')) {
          const circle = document.createElement('span');
          circle.className = 'oldyt-seek-circle';
          circle.setAttribute('aria-hidden', 'true');
          const forward = overlay.classList.contains('ytp-seek-overlay-animation-forward');
          circle.innerHTML = `<svg viewBox="0 0 53 14" focusable="false"><g${forward ? '' : ' transform="translate(53 0) scale(-1 1)"'}><path d="M0 0l11 7-11 7z"/><path d="M21 0l11 7-11 7z"/><path d="M42 0l11 7-11 7z"/></g></svg>`;
          overlay.append(circle);
        }
        let label = overlay.querySelector(':scope > .oldyt-seek-label');
        if (!label) {
          label = document.createElement('span');
          label.className = 'oldyt-seek-label';
          label.setAttribute('aria-hidden', 'true');
          overlay.append(label);
        }
        // Mirror native accumulated time; never change YouTube's own bound text node.
        const nativeText = overlay.querySelector('.ytp-seek-overlay-duration')?.textContent.trim() || '';
        const number = nativeText.match(/^[+\-\u2212]?\s*(\d+(?:[.,]\d+)?)$/);
        const text = number ? `${number[1]} ${ADVANCED.seekSecondsLabel}` : nativeText;
        if (label.textContent !== text) label.textContent = text;
      }
    }
  }
  function restoreUnifiedSeekFeedback(player) {
    // Newer players no longer activate .ytp-seek-overlay for keyboard seeks.
    // Read the native bubble instead; do not intercept keys or write video.currentTime.
    const nativeText = getProgressBar(player)?.querySelector('.ytp-unified-seek-text')?.textContent.trim() || '';
    const match = nativeText.match(/^([+\-\u2212])\s*(\d+(?:[.,]\d+)?)$/);
    const unifiedActive = player.classList.contains('ytp-unified-seek-active');
    const speed = /^2(?:[.,]0)?\s*[x\u00d7]$/i.test(nativeText);
    const replaceSpeed = CONFIG.classicPlaybackFeedback && speed && unifiedActive;
    mark(player, 'hide-seekbar-bubble', Boolean(unifiedActive &&
      ((CONFIG.hideSeekbarBubble && (match || nativeText === '0')) || replaceSpeed)));
    mark(player, 'speed-hold', replaceSpeed && !player.classList.contains('ytp-unified-seek-shrinking'));
    if (replaceSpeed && !player.querySelector(':scope > .oldyt-speed-feedback')) {
      const feedback = document.createElement('div');
      feedback.className = 'oldyt-speed-feedback';feedback.setAttribute('aria-hidden', 'true');
      const pill = document.createElement('div');pill.className = 'ytp-speedmaster-user-edu ytp-speedmaster-has-icon';
      const label = document.createElement('div');label.className = 'ytp-speedmaster-label';label.textContent = '2x';
      const icon = document.createElement('div');icon.className = 'ytp-speedmaster-icon';icon.innerHTML = ICONS.speed;
      pill.append(label, icon);feedback.append(pill);player.append(feedback);
    }
    const active = CONFIG.classicSeekFeedback && CONFIG.seekStyle !== 'native' &&
      unifiedActive &&
      !player.classList.contains('ytp-unified-seek-shrinking') && match &&
      Number(match[2].replace(',', '.')) > 0;
    mark(player, 'unified-feedback', Boolean(active), match?.[1] === '+' ? 'forward' : 'back');
    let overlay = player.querySelector(':scope > .oldyt-unified-seek-overlay');
    if (!active) return;
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'oldyt-unified-seek-overlay';
      overlay.setAttribute('aria-hidden', 'true');
      for (const direction of ['back', 'forward']) {
        const side = document.createElement('div');
        side.className = `ytp-seek-overlay-animation ytp-seek-overlay-animation-${direction}`;
        const duration = document.createElement('div');
        duration.className = 'ytp-seek-overlay-duration';
        side.append(duration);
        overlay.append(side);
      }
      player.append(overlay);
    }
    for (const side of overlay.children) {
      const duration = side.querySelector('.ytp-seek-overlay-duration');
      if (duration.textContent !== nativeText) duration.textContent = nativeText;
    }
  }
  function setIcon(button, key) {
    if (!button || !ICONS[key]) return;
    let icon = button.querySelector(':scope > .oldyt-classic-icon');
    if (!icon) {
      icon = document.createElement('span');
      icon.className = 'oldyt-classic-icon';
      icon.setAttribute('aria-hidden', 'true');
      button.append(icon);
    }
    if (icon.dataset.icon !== key) {
      icon.innerHTML = ICONS[key]; // Only bundled, local SVG strings.
      icon.dataset.icon = key;
    }
    if (button.dataset.oldytIcon !== key) button.dataset.oldytIcon = key;
  }

  function restore(player) {
    restoreFeedback(player);
    mark(player, 'controls', CONFIG.restoreControls);
    mark(player, 'red-progress', CONFIG.redProgress);
    mark(player, 'autoplay', CONFIG.classicAutoplay);
    mark(player, 'gradient', CONFIG.classicBottomGradient);
    mark(player, 'heatmap', CONFIG.classicHeatmap);
    restoreSeekPreview(player);
    restoreTooltips(player);
    const bottom = player.querySelector('.ytp-chrome-bottom');
    if (!bottom || !CONFIG.restoreControls) return;
    const left = bottom.querySelector('.ytp-left-controls');
    const prev = left?.querySelector('.ytp-prev-button');
    const play = left?.querySelector('.ytp-play-button');
    if (prev && play && prev.nextElementSibling !== play) left.insertBefore(prev, play);

    if (!CONFIG.classicControlIcons) return;
    const video = player.querySelector('video.html5-main-video') || player.querySelector('video');
    const playing = video ? !video.paused && !video.ended : player.classList.contains('playing-mode');
    setIcon(play, player.classList.contains('ended-mode') ? 'replay' : playing ? 'pause' : 'play');
    // YouTube's displayed volume may differ from the media element's internal gain.
    // Use its accessible slider value for the button's low/high-volume state.
    const slider = bottom.querySelector('.ytp-volume-panel[aria-valuenow], .ytp-volume-popover [role=slider][aria-valuenow]');
    const value = slider ? Number(slider.getAttribute('aria-valuenow')) : NaN;
    const min = Number(slider?.getAttribute('aria-valuemin') ?? 0);
    const max = Number(slider?.getAttribute('aria-valuemax') ?? 100);
    const volume = Number.isFinite(value) && max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : video?.volume ?? 1;
    const muted = Boolean(video?.muted) || volume === 0;
    // New DOM: the clickable button is INSIDE .ytp-mute-button.
    setIcon(bottom.querySelector('button.ytp-mute-button, .ytp-mute-button button'),
      muted ? 'muted' : volume <= 0.5 ? 'volumeLow' : 'volume');
    for (const key of ['prev', 'next', 'subtitles', 'settings', 'size', 'pip', 'remote', 'miniplayer']) {
      setIcon(bottom.querySelector(`.ytp-${key}-button`), key);
    }
    setIcon(bottom.querySelector('.ytp-fullscreen-button'),
      player.classList.contains('ytp-fullscreen') || document.fullscreenElement === player ? 'exitFullscreen' : 'fullscreen');
  }

  function attach(player) {
    if (players.has(player)) return;
    let queued = false;
    const schedule = () => {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        if (player.isConnected) restore(player);
      });
    };
    const observer = new MutationObserver(records => {
      // Ignore progress/time updates; react to controls being rebuilt or state changing.
      if (records.some(r => (r.type === 'attributes' && (r.attributeName !== 'style' || r.target.closest('.ytp-tooltip'))) ||
        (r.type === 'characterData' && r.target.parentElement?.closest('.ytp-seek-overlay-duration,.ytp-unified-seek-text,.ytp-tooltip')) ||
        (r.type === 'childList' && r.target.matches?.('.ytp-seek-overlay-duration,.ytp-unified-seek-text')) ||
        (r.type === 'childList' && r.target.closest?.('.ytp-tooltip') && !r.target.closest('.oldyt-preview-caption,.oldyt-tooltip-label')) ||
        [...r.addedNodes, ...r.removedNodes].some(n => n.nodeType === 1))) schedule();
    });
    observer.observe(player, { childList:true, characterData:true, subtree:true, attributes:true,
      attributeFilter:['class', 'aria-valuenow', 'aria-pressed', 'aria-label', 'd', 'style'] });
    const events = ['play', 'pause', 'ended', 'volumechange', 'loadedmetadata', 'emptied'];
    events.forEach(name => player.addEventListener(name, schedule, true));
    players.set(player, { observer, schedule, events });
    restore(player);
  }
  function scan() {
    document.querySelectorAll('.html5-video-player').forEach(attach);
    for (const [player, state] of players) {
      if (player.isConnected) continue;
      state.observer.disconnect();
      state.events.forEach(name => player.removeEventListener(name, state.schedule, true));
      players.delete(player);
    }
  }
  let scanQueued = false;
  new MutationObserver(records => {
    if (scanQueued || !records.some(r => [...r.addedNodes, ...r.removedNodes].some(n =>
      n.nodeType === 1 && (n.matches?.('.html5-video-player') || n.querySelector?.('.html5-video-player'))))) return;
    scanQueued = true;
    requestAnimationFrame(() => { scanQueued = false; scan(); });
  }).observe(document.documentElement, { childList:true, subtree:true });
  document.addEventListener('yt-navigate-finish', scan);
  document.addEventListener('fullscreenchange', () => players.forEach(state => state.schedule()));
  scan();
})();
