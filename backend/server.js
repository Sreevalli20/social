const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();
app.use(cors());
app.use(express.json());

// database
const db = new sqlite3.Database("database.db");

db.run(`
CREATE TABLE IF NOT EXISTS links(
 id INTEGER PRIMARY KEY AUTOINCREMENT,
 url TEXT,
 category TEXT,
 summary TEXT,
 date TEXT
)
`);

// category detector
function detectCategory(url){
 if(url.includes("instagram")) return "Social";
 if(url.includes("youtube")) return "Video";
 if(url.includes("twitter")) return "Thread";
 if(url.includes("github")) return "Coding";
 if(url.includes("medium")) return "Article";
 return "General";
}

// summary generator
function makeSummary(url){
 return "Saved content from " + new URL(url).hostname;
}

// save API
app.post("/save",(req,res)=>{
 const {link} = req.body;

 if(!link) return res.json({error:"No link provided"});

 const category = detectCategory(link);
 const summary = makeSummary(link);
 const date = new Date().toLocaleString();

 db.run(
  "INSERT INTO links(url,category,summary,date) VALUES(?,?,?,?)",
  [link,category,summary,date]
 );

 res.json({msg:"Saved successfully"});
});

// fetch API
app.get("/links",(req,res)=>{
 db.all("SELECT * FROM links ORDER BY id DESC",(err,rows)=>{
  res.json(rows);
 });
});

// start server
app.listen(5000,()=>{
 console.log("Server running → http://localhost:5000");
});