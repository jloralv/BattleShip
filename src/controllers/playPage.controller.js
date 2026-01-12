export const playPageControler =  (req, res, next) => {
    const page=req.query.type;
    res.render("playPage", {page})  
 }