import multer from "multer";
const storage = multer.diskStorage({
    filename:function(req,file,callback){
        callback(null,`${Date.now()}-${Math.round(Math.random() * 1e9)}`)
    }
})
const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, callback) => {
        const isImage = /^image\/(png|jpe?g|webp|gif|avif)$/.test(file.mimetype);
        callback(isImage ? null : new Error("Please choose a PNG, JPG, WebP, GIF or AVIF image."), isImage);
    }
})
export default upload;
