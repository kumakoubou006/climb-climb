from PIL import Image
N=['1home','2setup','3intro','4tut','4tut3','5sel','6placed','7open','8move','9die','10keep']
for k,cols,w in [('p',6,375),('l',3,667),('d',3,760)]:
    ims=[Image.open(f'/tmp/s/{k}_{n}.png').convert('RGB') for n in N];ims=[i.resize((w,int(i.height*w/i.width))) for i in ims];h=ims[0].height;r=(len(ims)+cols-1)//cols
    o=Image.new('RGB',(cols*(w+8),r*(h+8)),'#888')
    for i,m in enumerate(ims):o.paste(m,((i%cols)*(w+8),(i//cols)*(h+8)))
    o.save(f'/tmp/s/sheet_{k}.png')
