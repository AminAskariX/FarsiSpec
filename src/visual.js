import pngjs from 'pngjs';
const {PNG}=pngjs;
function read(bytes){
 if(bytes instanceof Uint8Array&&!Buffer.isBuffer(bytes))bytes=Buffer.from(bytes.buffer,bytes.byteOffset,bytes.byteLength);
 if(!Buffer.isBuffer(bytes)||bytes.length>20*1024*1024||bytes.length<24||bytes.toString('hex',0,8)!=='89504e470d0a1a0a')throw Error('Expected bounded PNG');
 if(bytes.readUInt32BE(8)!==13||bytes.toString('ascii',12,16)!=='IHDR')throw Error('Expected PNG IHDR header');
 const w=bytes.readUInt32BE(16),h=bytes.readUInt32BE(20);
 if(!w||!h||w*h>16000000)throw Error('PNG pixel limit exceeded');
 return PNG.sync.read(bytes);
}
export function comparePng(before,after,{channelTolerance=0,maxChangedPercent=0}={}){
 if(!Number.isInteger(channelTolerance)||channelTolerance<0||channelTolerance>255||!Number.isFinite(maxChangedPercent)||maxChangedPercent<0||maxChangedPercent>100)throw Error('Invalid visual threshold');
 const a=read(before),b=read(after);
 if(a.width!==b.width||a.height!==b.height)return {passed:false,dimensionMismatch:true,expected:[a.width,a.height],actual:[b.width,b.height],changedPercent:null,diff:null};
 const diff=new PNG({width:a.width,height:a.height});let changed=0;
 for(let i=0;i<a.data.length;i+=4){
  const different=[0,1,2,3].some(j=>Math.abs(a.data[i+j]-b.data[i+j])>channelTolerance);
  if(different){changed++;diff.data[i]=230;diff.data[i+1]=65;diff.data[i+2]=92;}
  else{const gray=Math.round((a.data[i]+a.data[i+1]+a.data[i+2])/3*.45+140);diff.data[i]=diff.data[i+1]=diff.data[i+2]=gray;}
  diff.data[i+3]=255;
 }
 const pixels=a.width*a.height,changedPercent=changed/pixels*100;
 return {passed:changedPercent<=maxChangedPercent,dimensionMismatch:false,changed,pixels,changedPercent,diff:PNG.sync.write(diff)};
}
