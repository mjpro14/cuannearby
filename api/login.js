const {makeCookie,clearCookie}=require('../lib/auth');
module.exports=async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method==='POST'){
    const password=(req.body&&req.body.password)||'';
    if(!process.env.ADMIN_PASSWORD||!process.env.SESSION_SECRET){
      return res.status(500).json({error:'Set ADMIN_PASSWORD and SESSION_SECRET in Vercel Environment Variables.'});
    }
    const a=Buffer.from(String(password)),b=Buffer.from(process.env.ADMIN_PASSWORD);
    const crypto=require('crypto');
    if(a.length!==b.length||!crypto.timingSafeEqual(a,b))return res.status(401).json({error:'Incorrect admin password.'});
    res.setHeader('Set-Cookie',makeCookie());
    return res.status(200).json({ok:true});
  }
  if(req.method==='DELETE'||req.method==='POST'&&req.query.action==='logout'){
    res.setHeader('Set-Cookie',clearCookie());return res.status(200).json({ok:true});
  }
  return res.status(405).json({error:'Method not allowed'});
};
