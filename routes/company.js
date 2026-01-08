var express=require("express");
var router = express.Router();
var exe = require("./../mysql_conn");


router.get("/",function(req,res){
    res.render("company/home.ejs");
});

router.get("/post_jobs",function(req,res){
    res.render("company/post_jobs.ejs");
});

function verifyLogin(req, res, next) {
    if (req.session.company_id) {
        next();
    } else {
  res.redirect("/company_login");
    }
}

router.post("/post_jobs_process",verifyLogin,async function(req,res){
    var d = req.body;
   var sql = `INSERT INTO jobs(company_id, job_title, job_description, job_type, min_experience, max_experience, skill, vacancies, reference_link) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`;
   var result = await exe(sql, [req.session.company_id, d.job_title, d.job_description, d.job_type, d.min_experience, d.max_experience, d.skill, d.vacancies, d.reference_link]);
   res.redirect("/company/jobs");
}); 

router.get("/jobs",verifyLogin,async function(req,res){
    var sql = `SELECT * FROM jobs WHERE company_id = ?`;
    var result = await exe(sql, [req.session.company_id]);
    res.render("company/jobs.ejs", {jobs: result});
});

router.get("/profile",verifyLogin,async function(req,res){
      var sql = `SELECT * FROM company WHERE company_id = ?`;
      var result = await exe(sql, [req.session.company_id]);
      res.render("company/profile.ejs", {company: result[0]});
});

router.get("/company_logout", function(req,res){
    req.session.destroy();
    res.redirect("/company_login");
});

router.get("/deletejob/:job_id", verifyLogin, async function(req, res) {
    var sql = `DELETE FROM jobs WHERE job_id = ? AND company_id = ?`;
    await exe(sql, [req.params.job_id, req.session.company_id]);
    res.redirect("/company/jobs");
});


router.get("/editjob/:job_id",verifyLogin, async function(req,res){
    var sql = `SELECT * FROM jobs WHERE job_id = ? AND company_id = ?`;
    var result = await exe(sql, [req.params.job_id, req.session.company_id]);
    res.render("company/edit_job.ejs", {job: result[0]});
});

router.post("/updated_job/:job_id",verifyLogin, async function(req,res){
    var sql = `UPDATE jobs SET job_title = ?, job_description = ?, job_type = ?, min_experience = ?, max_experience = ?, skill = ?, vacancies = ?, reference_link = ? WHERE job_id = ? AND company_id = ?`;
    var result = await exe(sql, [req.body.job_title, req.body.job_description, req.body.job_type, req.body.min_experience, req.body.max_experience, req.body.skill, req.body.vacancies, req.body.reference_link, req.params.job_id, req.session.company_id]);
    res.redirect("/company/jobs");
});

module.exports = router;