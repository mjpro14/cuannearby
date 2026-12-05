const {isAuthorized}=require('../lib/auth');
const {readRecords,saveRecords}=require('../lib/github');
module.exports=async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(!isAuthorized(req))return res.status(401).json({error:'Unauthorized. Please sign in again.'});
  try{
    if(req.method==='GET'){
      const data=await readRecords();
      return res.status(200).json({records:data.records});
    }
    if(req.method==='POST'){
      const {action,service,serial}=req.body||{};
      const cleanService=String(service||'').trim();
      const cleanSerial=String(serial||'').trim();
      if(!['add','delete'].includes(action))return res.status(400).json({error:'Invalid action.'});
      if(!cleanService||!cleanSerial)return res.status(400).json({error:'Service and serial are required.'});
      if(/[|\r\n]/.test(cleanService)||/[|\r\n]/.test(cleanSerial))return res.status(400).json({error:'Service and serial cannot contain | or line breaks.'});
      const data=await readRecords();
      let records=data.records;
      if(action==='add'){
        const exists=records.some(r=>r.service.toLowerCase()===cleanService.toLowerCase()&&r.serial.toLowerCase()===cleanSerial.toLowerCase());
        if(exists)return res.status(409).json({error:'This device is already registered for that service.'});
        records.push({service:cleanService,serial:cleanSerial});
      }else{
        const before=records.length;
        records=records.filter(r=>!(r.service===cleanService&&r.serial===cleanSerial));
        if(records.length===before)return res.status(404).json({error:'Device record was not found.'});
      }
      await saveRecords(records,data.sha,action==='add'?'Add licensed device':'Remove licensed device');
      return res.status(200).json({ok:true,records:records.length});
    }
    return res.status(405).json({error:'Method not allowed'});
  }catch(e){
    return res.status(500).json({error:e.message||'Server error'});
  }
};
