module.exports = (err, req, res, next) => {
    let status = 500;
    let message = "Internal server error";
    if (err.name === "ValidationError") {
        status = 400;
        message = Object.values(err.errors).map(e => e.message);
    } else if (err.code === 11000) {
        status = 409;
        message = "Duplicate record";
    } else if (err.name === "CastError") {
        status = 400;
        message = "Invalid ID";
    }
    res.status(status).json({success:false,message});
};
