const multer=require('multer');
const path=require('path');
const storage=multer.diskStorage({
destination:(req,file,cb)=>{
cb(null,'uploads/');
},
filename:(req,file,cb)=>{
const uniqueName=Date.now()+'-'+file.originalname;
cb(null,uniqueName);
}
});
const fileFilter=(req,file,cb)=>{
const allowedExtensions=/pdf|jpg|jpeg|png|doc|docx/;
const ext=allowedExtensions.test(path.extname(file.originalname).toLowerCase());
const mime=allowedExtensions.test(file.mimetype);
if(ext&&mime){
cb(null,true);
}else{
cb(new Error('Type de fichier non autorisé. Formats acceptés : PDF, JPG, PNG, DOC, DOCX'),false);
}
};
const upload=multer({
storage:storage,
fileFilter:fileFilter,
limits:{fileSize:25*1024*1024}
});
module.exports=upload;