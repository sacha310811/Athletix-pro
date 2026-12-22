import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const res = join(process.cwd(), 'android', 'app', 'src', 'main', 'res');
const foreground = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp" android:height="108dp"
    android:viewportWidth="512" android:viewportHeight="512">
    <group android:scaleX="0.58" android:scaleY="0.58" android:pivotX="256" android:pivotY="256">
        <path android:fillColor="#ff3038" android:pathData="M302,64a48,48 0 1,0 0,96a48,48 0 1,0 0,-96Z"/>
        <path android:fillColor="#ff3038" android:pathData="M302,165c-35,-20 -77,-19 -111,2 -38,23 -63,56 -94,100 48,-40 83,-55 119,-47 25,6 39,22 37,42 -2,23 -27,53 -59,86 55,-25 99,-53 117,-88 16,-31 6,-68 -9,-95Z"/>
        <path android:fillColor="#ff3038" android:pathData="M311,177c54,-15 102,-49 145,-105 -24,68 -67,116 -137,147 -3,-17 -5,-28 -8,-42Z"/>
        <path android:fillColor="#ff3038" android:pathData="M252,310c-58,28 -110,73 -174,145 77,-51 138,-85 194,-106 36,-14 66,-8 76,17 10,25 -2,62 -29,112 57,-55 91,-107 83,-150 -7,-39 -45,-61 -88,-58 -20,1 -41,8 -62,18Z"/>
    </group>
</vector>
`;
const adaptive = `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/athletix_icon_background"/>
    <foreground android:drawable="@drawable/athletix_icon_foreground"/>
</adaptive-icon>
`;
const color = `<?xml version="1.0" encoding="utf-8"?>
<resources><color name="athletix_icon_background">#080809</color></resources>
`;
await mkdir(join(res, 'drawable'), { recursive: true });
await mkdir(join(res, 'values'), { recursive: true });
await mkdir(join(res, 'mipmap-anydpi-v26'), { recursive: true });
await writeFile(join(res, 'drawable', 'athletix_icon_foreground.xml'), foreground);
await writeFile(join(res, 'values', 'athletix_icon_colors.xml'), color);
await writeFile(join(res, 'mipmap-anydpi-v26', 'ic_launcher.xml'), adaptive);
await writeFile(join(res, 'mipmap-anydpi-v26', 'ic_launcher_round.xml'), adaptive);
console.log('ATHLETIX PRO adaptive launcher icons generated.');
