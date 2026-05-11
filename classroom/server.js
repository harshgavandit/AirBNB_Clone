const express = require('express');
const app = express();
const cookieParser = require('cookie-parser');
const users = require('./routes/user.js');
const posts = require('./routes/post.js');

app.use(cookieParser('your-secret-key'));

app.get('/testcookies', (req, res) => {
  res.cookie('name', 'John');
  res.cookie('age', '25');
  res.send('Cookies set successfully!');
});

app.get('/setsignedcookie', (req, res) => {
  res.cookie('userToken', 'abc123xyz', { signed: true });
  res.send('Signed cookie set successfully!');
});

app.get('/verifysignedcookie', (req, res) => {
  const signedCookie = req.signedCookies.userToken;
  
  if (!signedCookie) {
    return res.send('No signed cookie found or cookie has been tampered with!');
  }
  
  res.send(`Signed cookie verified successfully! Value: ${signedCookie}`);
});

app.listen(3000, () => {
  console.log('Server is running on port 3000');
});

app.use("/users", users);
app.use("/posts", posts);





  