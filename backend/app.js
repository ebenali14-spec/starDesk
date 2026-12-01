const express=require("express")
const mysql=require("mysql")
const myConnection=require("express-myconnection")
const morgan = require("morgan")
const app=express()
const cors = require('cors');
app.use(express.json())
app.use(morgan("dev"))

const options={
    host:"localhost",
    user:'root',
    password:'',
    database:'stardesk',
    port:3306
}
app.use(cors({
  origin: 'http://localhost:4200',
  credentials: true
}));

app.use(express.static('uploads'))
app.use(cors()); 
app.use(myConnection(mysql,options,"pool"))

const typeDemande=require("./Routers/typeDemande")
app.use("/typeDemande",typeDemande)

const auth=require("./Routers/authent")
app.use("/authent",auth)
const comment=require("./Routers/comment")
app.use("/comment",comment)
const demande=require("./Routers/demande")
app.use("/demande",demande)
const agent=require("./Routers/agent")
app.use("/agent",agent)
const history=require("./Routers/history")
app.use("/history",history)
app.listen(3001,()=>{console.log("serveur pret a ecouter ")})