
require("dotenv").config();
const fs  = require("fs");

const axios = require("axios");

async function firstHandshake(){
    try{
        const response = await axios.post(`${process.env.url}/initiate-handshake`, {
            platform_name: process.env.platform_name,
            platform_key: process.env.key,
            platform_secret: process.env.secret,
            callback_url: "http://localhost:3000/callback",
        } );

        console.log("Initial handshake response: ", response.data)
        return response.data.data;
    }catch(err){
        console.error("Error in initial handshake: ", err);
    }
}

async function completeHandshake(token) {
    try{
        const response = await axios.post(`${process.env.url}/complete-handshake`, {
            handshake_token: token,
            platform_key : process.env.key,
        });
        console.log("Successful authentication: ", response.data)
        return response.data.data;
    }catch(err){
        console.error("Error finalizing handshake: ", err);
    }
}

async function retry(fun, retries = 5){
    try{
        for(let i = 0; i < retries; i++){
            await fun()
        }
    }catch(err){
        console.log("Failed Retries!");
    }
}

async function auth(){
    const handshake = await firstHandshake();
    if(!handshake){
        console.log("Failed in Initiating Handshake");
        return;
    }

    const {handshake_token, expires_at} = handshake;
    console.log("firstToken: ", handshake_token);
    console.log("Expiry: ", expires_at);

    const now = new Date();
    const expiry = new Date(expires_at);

    if(now > expiry){ //effectively prevent 2nd phase of auth when first phase token expired ---virtually impossible in this setup
        console.log("Token already expired! Restart Auth!"); 
        retry(auth, 3);
        return;
    }

    const kibali = await completeHandshake(handshake_token);
    if(!kibali){
        console.log("Handshake Failed to Complete! Restart.");
        return;
    }

    const {access_token, refresh_token} = kibali;
    const expire = kibali.expires_at; 
    console.log("FinalToken: ", access_token);
    console.log("Refresh Token: ", refresh_token);
    console.log("Expiry Time: ", expire); //6hrs

    console.log("Hurray! Access Token: ", access_token);
    return kibali;
}

async function keepToken(data) {
    fs.writeFileSync("db.json", JSON.stringify(data, null, 2));
}

async function getToken(){
    const data = await auth();
    console.log(`The data: ${data}`);
    if(data){
        // console.log(data);
        keepToken(data);
    }
}

getToken();
