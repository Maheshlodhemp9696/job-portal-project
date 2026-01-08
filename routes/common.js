var express=require("express");
var router = express.Router();
var exe = require("./../mysql_conn");

router.get("/",function(req,res){
    res.send("common home page");

})

router.get("/profile",function(req,res){
    res.render("common/home.ejs");
});



router.get("/company_login",async function(req,res){
 res.render("common/company_login.ejs");
});

router.post("/company_login_process",async function(req,res){
    var d = req.body;
   var sql = `SELECT * FROM company WHERE company_email = ? AND company_password = ?`;
   var result = await exe(sql, [d.company_email, d.company_password]);  
    if(result.length > 0){  
    req.session.company_id = result[0].company_id;
   
    res.render("company/home.ejs", { result:result[0]});

        }else{
       res.send("Invalid email or password");
   }
});

router.get("/company_register",async function(req,res){
 res.render("common/company_register.ejs");
});


router.post("/save_company",async function(req,res){
    try{
    var d = req.body;
   var sql = `INSERT INTO company(company_name, company_location, hr_name, hr_designation, hr_mobile,company_email,company_password) VALUES (?, ?, ?, ?, ?, ?, ?)`;
   var result = await exe(sql, [d.company_name, d.company_location, d.hr_name, d.hr_designation, d.hr_mobile, d.company_email, d.company_password]);
   res.redirect("/company_login");
   }catch(err){
       res.send("this email already registered");
   }

});

router.post("/login_process",async function(req,res){
    var d = req.body;
   var sql = `SELECT * FROM employee WHERE email = ? AND password = ?`;
   var result = await exe(sql, [d.email, d.password]);
   if(result.length > 0){
    req.session.id = result[0].id;
       res.redirect("/employee");
   }else{
       res.send("Invalid email or password");
   }
});


router.get("/register",function(req,res){
    res.render("common/register.ejs");
});

router.post("/register_process",async function(req,res){
   try{ var d = req.body;
   var sql = `INSERT INTO employee (name,email,mobile,address,password) VALUES (?, ?, ?, ?, ?)`;
   var result = await exe(sql, [d.name, d.email, d.mobile, d.address, d.password]);
   res.redirect("/login");
   }catch(err){
       res.send("this email already registered");
   }
});

router.get("/login",function(req,res){
    res.render("common/login.ejs");
});

router.post("/employee_login_process", async function(req, res) {
    var d = req.body;
    var sql = "SELECT * FROM employee WHERE email=? AND password=?";
    var sql1 = "select * from skill";
    var result = await exe(sql, [d.email, d.password]);
    var skill = await exe(sql1);
    // res.send(skill)
    if (result.length > 0) {
        // ✅ Set session here
        req.session.employee_id = result[0].id; 
        console.log("Session set:", req.session.employee_id); // should print a number
      res.render("employee/home.ejs", { employee: result[0],skill });

    } else {
        res.send("Invalid email or password");
      
    }
});
    
router.get("/common/edit_profile", async function(req, res) {
  try {
    const id = req.session.employee_id;
    const sql = "SELECT * FROM employee WHERE id=?";
    const result = await exe(sql, [id]);
    res.render("employee/edit_profile.ejs", { employee: result[0] });
  } catch (err) {
    console.log("Error:", err);


    res.send("Error fetching profile");
  }
});

router.post("/save_edit", async function(req, res) {
  try {
    var d = req.body;
    var id = req.session.employee_id; // get employee id from session

    var sql = `UPDATE employee SET name=?, email=?, mobile=?, address=? WHERE id=?`;
    await exe(sql, [d.new_name, d.new_email, d.new_mobile, d.new_address, id]);

    res.redirect("/common/edit_profile"); // go back to profile page
  } catch (err) {
    console.log(err);
    res.send("Error updating profile");
  }
});



router.get("/common/companies", async function(req, res) {
  try {
    const sql = "SELECT * FROM company";
    const result = await exe(sql);
    res.render("common/companies.ejs", { companies: result });
  } catch (err) {
    console.log("Error:", err);
    res.send("Error fetching companies");
  }
});



module.exports = router;