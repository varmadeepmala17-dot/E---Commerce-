const express = require('express');
const billRoute = express.Router();
let Bill = require('./bill.model');
//save bill
billRoute.route('/billsave').post((req, res)=> {    
let bill = new Bill(req.body);

bill.save().then(bill => {
      res.send({'bill': 
      'bill added successfully'
      });
    }).catch(err => {
    res.send(err);
    });
});
     
//show all bill by customer id
billRoute.route
('/billshow/:cid').get((req, res)=> {        
  Bill.find({"cid":req.params.cid})
    .then(bill => {      
      res.send(bill);
      res.end();
    }).catch(err => {
    res.send(err);
    res.end();
    });
});

/*
billRoute.route
('/billshowbillids/:cid').get((req, res)=> {        
  Bill.distinct("billid",{"cid":req.params.cid})
    .then(bill => {      
      res.send(bill);
      res.end();
    }).catch(err => {
    res.send(err);
    res.end();
    });
});
*/
/*
billRoute.route('/billshowbillids/:cid').get((req, res) => {
  Bill.find({ cid: req.params.cid })
    .sort({ billid: -1 })
    .select("billid -_id") // only return billid field
    .then(bills => {
      const billids = bills.map(b => b.billid);
      res.send(billids);
    })
    .catch(err => {
      res.status(500).send(err);
    });
});
*/
billRoute.route('/billshowbillids/:cid').get((req, res) => {
  Bill.find({ cid: req.params.cid })
    .sort({ billid: -1 })
    .select("billid billdate -_id")
    .then(bills => {
      // Remove duplicates manually
      const uniqueBills = [];
      const seen = new Set();

      for (const b of bills) {
        if (!seen.has(b.billid)) {
          seen.add(b.billid);
          uniqueBills.push(b);
        }
      }

      res.send(uniqueBills);
    })
    .catch(err => {
      res.status(500).send(err);
    });
});

billRoute.route('/billshowbilldates/:cid').get((req, res) => {
  Bill.find({ cid: req.params.cid })
    .sort({ billid: -1 })
    .select("billid billdate -_id")
    .then(bills => {
      // Remove duplicates manually
      const uniqueBills = [];
      const seen = new Set();

      for (const b of bills) {
        if (!seen.has(b.billdate)) {
          seen.add(b.billdate);
          uniqueBills.push(b);
        }
      }

      res.send(uniqueBills);
    })
    .catch(err => {
      res.status(500).send(err);
    });
});


//get Id of last Entered bill to generate ID for next bill
billRoute.route
('/getbillid').get((req, res)=> {   
  Bill.find().sort({"billid":-1}).limit(1)
    .then(bill => {     
      console.log(bill);
      res.send(bill);
      res.end();
    }).catch(err => {
        res.send(err);
        res.end();
    });
});       

//get bill details by billid
billRoute.route
('/showbillbyid/:billid').get((req, res)=> {        
  Bill.find({"billid":req.params.billid})
    .then(bill => {      
      res.send(bill);
      res.end();
    }).catch(err => {
        res.send(err);
        res.end();
    });
});

//get bill details by bill date
billRoute.route
('/showbillbydate/:billdate').get((req, res)=> {        
  Bill.find({"billdate":req.params.billdate})
    .then(bill => {      
      res.send(bill);
      res.end();
    }).catch(err => {
        res.send(err);
        res.end();
    });
});

//show all bill 
billRoute.route
('/billshow').get((req, res)=> {        
  Bill.find()
    .then(bill => {      
      res.send(bill);
      res.end();
    }).catch(err => {
    res.send(err);
    res.end();
    });
});

module.exports = billRoute;
