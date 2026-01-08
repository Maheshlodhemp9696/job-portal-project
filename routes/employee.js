var express=require("express");
var router = express.Router();
var exe = require("./../mysql_conn");


router.get("/",function(req,res){
    res.send("employee home page open to all");

})

router.get("/profile",function(req,res){
    res.send("employee profile page");
});


function verifyLogin(req, res, next) {
    if (req.session && req.session.employee_id) {
        // user is logged in
        next();
    } else {
        // not logged in
        res.redirect("/login");
    }
}

router.get("/education",async function(req,res){
res.render("employee/education.ejs")
});
 
router.post("/employee/education_process",verifyLogin,async function(req,res){
 var d = req.body;   
    var sql = `INSERT INTO education(id,degree,institution, field_of_study, start_year, end_year, percentage) VALUES (?, ?, ?, ?, ?, ?, ?)`;
    var result = await exe(sql, [req.session.employee_id, d.degree, d.institution, d.field_of_study, d.start_year, d.end_year, d.percentage]);
    res.render();

});


// Skill Page
router.get("/add_skill", async function(req, res) {
    const id = req.session.employee_id;
    const skills = await exe("SELECT * FROM skill WHERE employee_id=?", [id]);
    res.render("employee/skill.ejs", { skills });
});

// Save Skill
router.post("/save_skill", async function(req, res) {
    const id = req.session.employee_id;
    const sql = "INSERT INTO skill (employee_id, skill) VALUES (?, ?)";
    await exe(sql, [id, req.body.skill]);
   
    res.redirect("/employee/add_skill");
});

// Delete Skill
router.get("/delete_skill/:id", async function(req, res) {
    const sql = "DELETE FROM skill WHERE id=?";
    await exe(sql, [req.params.id]);
  res.redirect("/employee/add_skill");
});

router.get("/logout", async function (req, res) {
        req.session.destroy(() => {
        res.redirect("/login_process"); 
    });
});

router.get("/employee/edit_experience",async function(req,res){
    const id = req.session.employee_id;
    const experience = await exe("select* from Skill where employee_id=?",[id]);
    res.render("/experience.ejs",{experience});
})

module.exports = router;