"""Pack the captured browser frames into groups requested as the visitor moves."""
from pathlib import Path
from PIL import Image
import json,sys

source=Path(sys.argv[1])
dest=Path(__file__).resolve().parents[1]/'public/finder/entrance'
for variant in ('landscape','portrait'):
    folder=source/variant
    info=json.loads((folder/'frames.json').read_text())
    w,h=info['width'],info['height']
    for light,count in [('off',len(info['frames'])),('lit',info['litCount'])]:
        for first in range(0,count,6):
            length=min(count-first,6)
            sheet=Image.new('RGBA',(w*3,h*((length+2)//3)))
            for n in range(length):
                with Image.open(folder/f'{light}-{first+n}.webp') as frame:
                    sheet.paste(frame.convert('RGBA'),(n%3*w,n//3*h))
                    if n+first==0 and light=='off':
                        frame.save(dest/f'garden-{variant}.webp',quality=91,method=4)
            sheet.save(dest/f'{variant}-{light}-{first//6}.webp',quality=79,method=4)
    (dest/f'{variant}.json').write_text(json.dumps(info,separators=(',',':')))
