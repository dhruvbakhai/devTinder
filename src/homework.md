Explore routing and use of ?, + , (), \* in the routes

Use of regex in routes /a/ , /.\*fly$/

Reading the query params in the routes

Reading the dynamic routes

Multiple Route Handlers - Play with the code

next()

next function and errors along with res.send()

app.use("/route", rH, [rH2, rH3], rH4, rh5);

What is a Middleware? Why do we need it?

How express JS basically handles requests behind the scenes

Difference app.use and app.all

Write a dummy auth middleware for admin

Write a dummy auth middleware for all user routes, except /user/login

Error Handling using app.use("/", (err, req, res, next) = {});

Create a free cluster on MongoDB official website (Mongo Atlas)

Install mongoose library

Connect your application to the Database "Connection-url"/devTinder

Call the connectDB function and connect to database before starting application on 7777

Create a userSchema & user Model

Create POST /sigup API to add data to database

Push some documents using API calls from postman

Error Handling using try , catch

Install validator

Explore validator library funcation and Use vlidator funcs for password, email, photoURL

NEVER TRUST req.body

Validate data in Signup API

Install bcrypt package

Create PasswordHash using bcrypt.hash & save the user is excrupted password

Create login API

Compare passwords and throw errors if email or password is invalid

install cookie-parser

just send a dummy cookie to user

create GET /profile APi and check if you get the cookie back

install jsonwebtoken

IN login API, after email and password validation, create e JWT token and send it to user in cookies

read the cookies inside your profile API and find the logged in user

userAuth Middleware

Add the userAuth middle ware in profile API and a new sendConnectionRequest API

Set the expiry of JWT token and cookies to 7 days

Create userSchema method to getJWT()

Create UserSchema method to comparepassword(passwordInputByUser)

DB credentials: see MONGODB_URI in .env (not committed)
