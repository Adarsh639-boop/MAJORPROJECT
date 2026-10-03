class ExpressError extends Error{
    constructor(statusCode,message){
        super();
        this.statusCode=statusCode;
        this.messag=message;
       
    }
}

module.exports = ExpressError;