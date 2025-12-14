const express = require("express");
const cors = require("cors");
const app = express();

app.use(cors());
app.use(express.json());

const MASTER_COMMAND = "GEN-APOLLON";
const KEY_LIFETIME = 24 * 60 * 60 * 1000;

// Хранилище ключей (в памяти сервера)
const keys = new Map();

function generateKey(){
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let key = "DP-";
  for(let i=0;i<4;i++) key += chars[Math.floor(Math.random()*chars.length)];
  key += "-";
  for(let i=0;i<4;i++) key += chars[Math.floor(Math.random()*chars.length)];
  return key;
}

// 🔑 генерация ключа
app.post("/generate", (req,res)=>{
  if(req.body.command !== MASTER_COMMAND){
    return res.status(403).json({error:"forbidden"});
  }

  const key = generateKey();
  keys.set(key,{
    used:false,
    expires:Date.now()+KEY_LIFETIME
  });

  res.json({key});
});

// 👤 проверка ключа
app.post("/check", (req,res)=>{
  const {key} = req.body;
  const data = keys.get(key);

  if(!data) return res.json({ok:false,error:"invalid"});
  if(data.used) return res.json({ok:false,error:"used"});
  if(Date.now()>data.expires){
    keys.delete(key);
    return res.json({ok:false,error:"expired"});
  }

  data.used = true;
  res.json({ok:true});
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, ()=>console.log("SERVER ON"));
