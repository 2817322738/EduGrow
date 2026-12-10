// 界面皮肤注册表（新增/下线皮肤只需编辑本文件 + css/skins.css，无需修改 index.html 与核心逻辑）
const SKIN_REGISTRY = [
  {
    id: 'default',
    name: '默认靛紫',
    swatch: 'linear-gradient(135deg,#6366F1,#EC4899)',
    metaDark: '#0B0F19',
    metaLight: '#F6F7FB',
    atmosphere: null,
    bannerSvg: '',
    sidebarHtml: ''
  },
  {
    id: 'christmas',
    name: '圣诞冬韵',
    swatch: 'linear-gradient(135deg,#15803D,#DC2626,#F59E0B)',
    metaDark: '#0B0F11',
    metaLight: '#FAF8F3',
    atmosphere: { count: 14, glyph: '❄', cls: 'skin-flake', minSize: 10 },
    bannerSvg: `
      <svg class="banner-decor-svg" width="220" height="140" viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute; top:0; right:0; pointer-events:none; opacity:0.38;">
        <g stroke="#6E857B" stroke-width="1.4" stroke-linecap="round">
          <path d="M52 24V52M38 38H66M42 28L62 48M62 28L42 48"/>
          <path d="M49 27L52 30L55 27M49 49L52 46L55 49M41 35L44 38L41 41M63 35L60 38L63 41"/>
        </g>
        <g stroke="#6E857B" stroke-width="1.2" stroke-linecap="round" opacity="0.75">
          <path d="M104 64V84M94 74H114M97 67L111 81M111 67L97 81"/>
        </g>
        <g stroke="#3F6251" stroke-width="1.5" stroke-linecap="round">
          <path d="M220 18C185 32 155 44 118 52"/>
          <path d="M198 27L186 10M192 29L208 42M180 34L168 15M174 36L190 52M160 41L148 22M154 43L170 59M140 47L130 30M134 48L148 64"/>
          <path d="M220 68C192 78 170 86 142 92"/>
          <path d="M202 74L192 58M196 76L210 90M182 81L172 64M176 83L190 98M162 87L154 72M156 89L168 103"/>
        </g>
      </svg>`,
    sidebarHtml: `
      <div class="decor-xmas-card">
        <svg class="decor-xmas-tree" width="56" height="64" viewBox="0 0 56 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path class="decor-twinkle" d="M28 4L30.2 9.4L36 10L31.6 13.8L32.8 19.5L28 16.5L23.2 19.5L24.4 13.8L20 10L25.8 9.4L28 4Z" fill="#D4A853"/>
          <path d="M28 15L15 31H41L28 15Z" fill="#2E5A44"/>
          <path d="M28 24L11 43H45L28 24Z" fill="#234836"/>
          <path d="M28 34L8 54H48L28 34Z" fill="#1B3A2B"/>
          <rect x="25" y="54" width="6" height="6" rx="1.5" fill="#7A5638"/>
          <circle class="decor-twinkle" cx="24" cy="27" r="1.6" fill="#E6C27A"/>
          <circle class="decor-twinkle d2" cx="33" cy="36" r="1.8" fill="#C94A4A"/>
          <circle class="decor-twinkle d3" cx="21" cy="44" r="1.8" fill="#E6C27A"/>
          <circle cx="35" cy="49" r="1.6" fill="#F8FAFC"/>
          <circle cx="11" cy="21" r="1.2" fill="#D4A853" opacity="0.6"/>
          <circle cx="45" cy="25" r="1.2" fill="#D4A853" opacity="0.6"/>
        </svg>
        <div class="decor-xmas-text">
          <div class="decor-xmas-title">Merry Christmas</div>
          <div class="decor-xmas-sub">冬日暖光 · 教研生辉</div>
        </div>
      </div>`
  },
  {
    id: 'spring',
    name: '新春雅韵',
    swatch: 'linear-gradient(135deg,#DC2626,#E11D48,#F59E0B)',
    metaDark: '#0F0D10',
    metaLight: '#FDF8F3',
    atmosphere: { count: 12, glyph: '✦', cls: 'skin-sparkle', minSize: 9 },
    bannerSvg: `
      <svg class="banner-decor-svg" width="220" height="140" viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute; top:0; right:0; pointer-events:none; opacity:0.32;">
        <g stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
          <path d="M172 0V20"/>
          <rect x="165" y="20" width="14" height="4" rx="1"/>
          <ellipse cx="172" cy="40" rx="17" ry="16"/>
          <ellipse cx="172" cy="40" rx="8" ry="16" opacity="0.65"/>
          <rect x="166" y="56" width="12" height="3.5" rx="1"/>
          <path d="M172 60V76M168 62V72M176 62V72"/>
          <path d="M108 86C108 80 113 76 119 77C122 71 131 71 135 77C141 76 146 80 146 86C146 90 142 93 137 93H116C111 93 108 90 108 86Z" opacity="0.7"/>
          <path d="M58 34L62 42L70 46L62 50L58 58L54 50L46 46L54 42L58 34Z" opacity="0.55"/>
        </g>
      </svg>`,
    sidebarHtml: `
      <div class="decor-spring-card">
        <div class="decor-spring-top">
          <svg class="decor-lantern sway-l" viewBox="0 0 28 38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <line x1="14" y1="0" x2="14" y2="6" stroke="#FBBF24" stroke-width="2"/>
            <rect x="10" y="5" width="8" height="3" rx="1" fill="#F59E0B"/>
            <ellipse cx="14" cy="17" rx="11" ry="10" fill="#DC2626"/>
            <ellipse cx="14" cy="17" rx="5.5" ry="10" stroke="#FBBF24" stroke-width="1" opacity="0.65"/>
            <rect x="10" y="26" width="8" height="3" rx="1" fill="#F59E0B"/>
            <line x1="14" y1="29" x2="14" y2="37" stroke="#FBBF24" stroke-width="2"/>
          </svg>
          <div class="decor-hengpi">桃李芬芳</div>
          <svg class="decor-lantern sway-r" viewBox="0 0 28 38" fill="none" xmlns="http://www.w3.org/2000/svg">
            <line x1="14" y1="0" x2="14" y2="6" stroke="#FBBF24" stroke-width="2"/>
            <rect x="10" y="5" width="8" height="3" rx="1" fill="#F59E0B"/>
            <ellipse cx="14" cy="17" rx="11" ry="10" fill="#DC2626"/>
            <ellipse cx="14" cy="17" rx="5.5" ry="10" stroke="#FBBF24" stroke-width="1" opacity="0.65"/>
            <rect x="10" y="26" width="8" height="3" rx="1" fill="#F59E0B"/>
            <line x1="14" y1="29" x2="14" y2="37" stroke="#FBBF24" stroke-width="2"/>
          </svg>
        </div>
        <div class="decor-spring-body">
          <div class="decor-couplet">三尺讲台育桃李</div>
          <div class="decor-fu-wrap">
            <div class="decor-fu"><span>福</span></div>
            <div class="decor-spring-wish">新春大吉</div>
          </div>
          <div class="decor-couplet">四季耕耘满园春</div>
        </div>
      </div>`
  },
  {
    id: 'sakura',
    name: '樱花春日',
    swatch: 'linear-gradient(135deg,#EC4899,#F9A8D4)',
    metaDark: '#0E0D14',
    metaLight: '#FFF8FA',
    atmosphere: { count: 14, glyph: '❀', cls: 'skin-petal', minSize: 11 },
    bannerSvg: `
      <svg class="banner-decor-svg" width="220" height="140" viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute; top:0; right:0; pointer-events:none; opacity:0.34;">
        <g stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">
          <path d="M220 22C184 34 152 46 112 64"/>
          <path d="M178 36C166 24 156 16 142 10"/>
          <circle cx="144" cy="48" r="7" opacity="0.8"/>
          <circle cx="154" cy="54" r="6" opacity="0.7"/>
          <circle cx="136" cy="56" r="6" opacity="0.7"/>
          <circle cx="145" cy="54" r="2.2"/>
          <circle cx="186" cy="24" r="5.5" opacity="0.75"/>
          <circle cx="194" cy="30" r="5" opacity="0.65"/>
          <path d="M88 32C94 28 100 32 96 38C92 42 84 36 88 32Z" opacity="0.6"/>
          <path d="M120 92C125 88 131 92 127 97C123 101 116 96 120 92Z" opacity="0.55"/>
        </g>
      </svg>`,
    sidebarHtml: `
      <div class="decor-sakura-card">
        <svg class="decor-sakura-svg" width="56" height="56" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M8 52C20 42 36 30 56 18" stroke="#9D4B63" stroke-width="2" stroke-linecap="round"/>
          <path d="M28 36C34 26 40 20 46 12" stroke="#9D4B63" stroke-width="1.6" stroke-linecap="round"/>
          <g class="decor-float">
            <circle cx="24" cy="34" r="4.5" fill="#F9A8D4"/>
            <circle cx="31" cy="37" r="4.5" fill="#F472B6"/>
            <circle cx="28" cy="44" r="4.5" fill="#FBCFE8"/>
            <circle cx="21" cy="41" r="4.5" fill="#F472B6"/>
            <circle cx="26" cy="39" r="2.2" fill="#FDE047"/>
          </g>
          <g class="decor-float d2">
            <circle cx="44" cy="18" r="4" fill="#FBCFE8"/>
            <circle cx="50" cy="21" r="4" fill="#F472B6"/>
            <circle cx="47" cy="27" r="4" fill="#F9A8D4"/>
            <circle cx="41" cy="24" r="4" fill="#EC4899"/>
            <circle cx="45.5" cy="22.5" r="1.9" fill="#FDE047"/>
          </g>
        </svg>
        <div class="decor-xmas-text">
          <div class="decor-sakura-title">樱花春日</div>
          <div class="decor-xmas-sub">春风化雨 · 满径芬芳</div>
        </div>
      </div>`
  },
  {
    id: 'ocean',
    name: '夏日海洋',
    swatch: 'linear-gradient(135deg,#0284C7,#14B8A6)',
    metaDark: '#091018',
    metaLight: '#F2FAFD',
    atmosphere: { count: 12, glyph: '○', cls: 'skin-bubble', minSize: 10 },
    bannerSvg: `
      <svg class="banner-decor-svg" width="220" height="140" viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute; top:0; right:0; pointer-events:none; opacity:0.32;">
        <g stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
          <path d="M84 82C104 72 124 92 144 82C164 72 184 92 204 82C212 78 216 79 220 81"/>
          <path d="M98 98C118 88 138 108 158 98C178 88 198 108 220 97" opacity="0.75"/>
          <circle cx="174" cy="34" r="14" opacity="0.7"/>
          <path d="M174 12V16M174 52V56M152 34H156M192 34H196M158 18L161 21M187 47L190 50M190 18L187 21M161 47L158 50" opacity="0.6"/>
          <circle cx="122" cy="48" r="4" opacity="0.5"/>
          <circle cx="136" cy="34" r="2.5" opacity="0.45"/>
        </g>
      </svg>`,
    sidebarHtml: `
      <div class="decor-ocean-card">
        <svg class="decor-ocean-svg" width="56" height="56" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="48" cy="15" r="6" fill="#FBBF24" opacity="0.88"/>
          <g class="decor-boat">
            <path d="M28 14L28 38L15 38L28 14Z" fill="#E0F2FE"/>
            <path d="M31 19L31 38L42 38L31 19Z" fill="#7DD3FC"/>
            <path d="M12 40H46L41 47H17L12 40Z" fill="#0284C7"/>
          </g>
          <path d="M4 50C14 45 24 55 34 50C44 45 52 55 60 50" stroke="#38BDF8" stroke-width="2" stroke-linecap="round"/>
          <path d="M8 56C18 52 28 60 38 56C48 52 54 58 60 56" stroke="#06B6D4" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>
        </svg>
        <div class="decor-xmas-text">
          <div class="decor-ocean-title">夏日海洋</div>
          <div class="decor-xmas-sub">扬帆学海 · 乘风破浪</div>
        </div>
      </div>`
  },
  {
    id: 'midautumn',
    name: '中秋桂月',
    swatch: 'linear-gradient(135deg,#1E1B4B,#F59E0B)',
    metaDark: '#0B0E18',
    metaLight: '#FCF9F2',
    atmosphere: { count: 12, glyph: '✿', cls: 'skin-osmanthus', minSize: 10 },
    bannerSvg: `
      <svg class="banner-decor-svg" width="220" height="140" viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute; top:0; right:0; pointer-events:none; opacity:0.34;">
        <g stroke="currentColor" stroke-width="1.4" stroke-linecap="round">
          <circle cx="164" cy="46" r="24"/>
          <circle cx="164" cy="46" r="32" stroke-dasharray="3 5" opacity="0.55"/>
          <path d="M112 78C112 73 117 69 122 70C125 65 133 65 136 70C141 69 146 73 146 78C146 82 143 85 138 85H119C115 85 112 82 112 78Z" opacity="0.7"/>
          <path d="M74 30L76.5 36L82.5 38.5L76.5 41L74 47L71.5 41L65.5 38.5L71.5 36L74 30Z" opacity="0.6"/>
          <circle cx="104" cy="24" r="2" opacity="0.6"/>
        </g>
      </svg>`,
    sidebarHtml: `
      <div class="decor-moon-card">
        <svg class="decor-moon-svg" width="56" height="56" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
          <circle cx="32" cy="28" r="18" fill="#FBBF24" opacity="0.16"/>
          <circle cx="32" cy="28" r="13" fill="#FDE68A"/>
          <path d="M29 33C27 33 26 31.4 26.8 29.6C27.4 28 29.2 27.4 30.8 27.8C30.2 25 30.6 22 32 21.4C33 21 33.4 23.8 32.8 27C34 24.2 35.4 22.4 36.4 23C37 23.6 36 26.2 34.8 28.4C36.6 29 38 31 37.2 32.8C36.8 34.2 34.2 34.6 31.6 34.6C30.4 34.6 29.6 34 29 33Z" fill="#B45309" opacity="0.75"/>
          <path d="M10 47C10 44.5 12.5 42.5 15.2 43C16.8 40.5 20.8 40.5 22.6 43C25.2 42.5 27.8 44.5 27.8 47C27.8 49 26 50.5 23.8 50.5H13.5C11.5 50.5 10 49 10 47Z" fill="#F59E0B" opacity="0.48"/>
          <circle class="decor-twinkle" cx="14" cy="18" r="1.5" fill="#FBBF24"/>
          <circle class="decor-twinkle d2" cx="52" cy="22" r="1.8" fill="#FDE68A"/>
        </svg>
        <div class="decor-xmas-text">
          <div class="decor-moon-title">中秋桂月</div>
          <div class="decor-xmas-sub">丹桂飘香 · 花好月圆</div>
        </div>
      </div>`
  },
  {
    id: 'mono',
    name: '极简黑白',
    swatch: 'linear-gradient(135deg,#18181B 50%,#F4F4F5 50%)',
    metaDark: '#09090B',
    metaLight: '#FAFAFA',
    atmosphere: null,
    bannerSvg: `
      <svg class="banner-decor-svg" width="220" height="140" viewBox="0 0 220 140" fill="none" xmlns="http://www.w3.org/2000/svg" style="position:absolute; top:0; right:0; pointer-events:none; opacity:0.22;">
        <g stroke="currentColor" stroke-width="1.2">
          <circle cx="176" cy="44" r="34"/>
          <circle cx="176" cy="44" r="20"/>
          <line x1="120" y1="44" x2="220" y2="44"/>
          <line x1="176" y1="0" x2="176" y2="100"/>
        </g>
      </svg>`,
    sidebarHtml: `
      <div class="decor-mono-card">
        <div class="decor-mono-top">
          <span class="decor-mono-tag">MONO EDITION</span>
          <span class="decor-mono-dot"></span>
        </div>
        <div class="decor-mono-quote">极简专注 · 回归教学本真</div>
      </div>`
  }
];
