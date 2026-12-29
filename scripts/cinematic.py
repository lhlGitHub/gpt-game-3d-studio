"""Build a local art-direction contact sheet. No artwork is copied into game.zip."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageOps
from vision5 import _open, _metrics, _pixels

VISUAL = ('style','model','material','lighting','depth','motion','life')
CHECKS = ('artDirection','assetDetail','staging','characterMotion','playerChoice','revision')

def compare(project, build):
    """Allow technical prototypes without an art target. Final approval requires one."""
    target = Path(project)/'art-target.png'
    if not target.exists():
        return
    if target.is_symlink() or not target.is_file():
        raise ValueError('Use a regular project-local art-target.png')
    images = [target, build/'captures/level-0.png', build/'captures/moved-0.png']
    board = Image.new('RGB',(1920,404),'#102332')
    draw = ImageDraw.Draw(board)
    for i, (src, title) in enumerate(zip(images,('ART TARGET','OPENING','AFTER INPUT'))):
        img = _open(src)
        if _metrics(_pixels(img.copy()))['blank']:
            raise ValueError('Empty art comparison image: '+src.name)
        fitted = ImageOps.contain(img,(624,352),Image.Resampling.LANCZOS)
        board.paste(fitted,(i*640+(640-fitted.width)//2,42+(352-fitted.height)//2))
        draw.text((i*640+12,12),title,fill='#F5E9C9',font_size=18)
    board.save(build/'art-review.jpg',quality=92)
