import 'dotenv/config';


import express from 'express';
const app = express();


import helmet from 'helmet';
app.use(helmet());


import cors from 'cors';
app.use(cors({
    origin: "http://localhost:5173",
    credentials: true
}));


import { rateLimit } from 'express-rate-limit';
const limiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	limit: 500, // Limit each IP to 100 requests per `window` (here, per 15 minutes).
	standardHeaders: 'draft-8', // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
	legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
	ipv6Subnet: 56, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
    message: { errorMessage: "Too many requests. Please try again later." }
});
app.use(limiter);


const authenticationLimiter = rateLimit({
	windowMs: 15 * 60 * 1000, // 15 minutes
	limit: 5, // Limit each IP to 5 requests per `window` (here, per 15 minutes).
	standardHeaders: 'draft-8', // draft-6: `RateLimit-*` headers; draft-7 & draft-8: combined `RateLimit` header
	legacyHeaders: false, // Disable the `X-RateLimit-*` headers.
	ipv6Subnet: 60, // Set to 60 or 64 to be less aggressive, or 52 or 48 to be more aggressive
    message: { errorMessage: "Too many authentication attempts. Please try again later." }
});
app.use('/auth/login', authenticationLimiter);
app.use('/auth/signup', authenticationLimiter);


app.use(express.json());


import session from 'express-session';
app.use(session({
    secret: process.env.SESSION_KEY,
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false }
}));


import profilesRouter from './routers/profilesRouter.js';
app.use(profilesRouter);

import authRouter from './routers/authRouter.js';
app.use(authRouter);



const PORT = process.env.PORT || 8080;

app.listen(PORT, (error) => {
    if (error) {
        console.log(error);
        return;
    }

    console.log("Server is running on port", PORT);

});