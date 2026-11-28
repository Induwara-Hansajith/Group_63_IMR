const skillsServicesService = require('./skillsServices.service');

async function getSkills(req,res,next) {

    try {
        const skills = await skillsServicesService.getSkills();
        res.json(skills);
    } catch (error) {
        next (error);
    }
}
async function getServices(req,res,next) {
    try {
        const services = await skillsServicesService.getServices();
        res.json(services);
    } catch (error) {
        next(error);
    }
}
async function getMySkills(req,res,next) {
    try {
        const skills = await skillsServicesService.getMySkills(req.user.userid);
        res.json(skills);
    } catch (error) {
        next(error);
    }
}
async function addMySkill(req,res,next) {
    try {
        const result = await skillsServicesService.addMySkill(req.user.userid,req.body);
        res.status(201).json(result);
    } catch (error) {
        next(error);
    }
} 
async function updateMySkill(req,res,next) {
    try {
        const result = await skillsServicesService.updateMySkill(req.user.userid,req.params.skillId,req.body);
        res.json(result);
    } catch (error) {
        next(error);
    }
}
async function deleteMySkill(req,res,next) {
    try {
        const result = await skillsServicesService.deleteMySkill(req.user.userid,req.params.skillId);
        res.json(result);
    } catch (error) {
        next (error);
    }
}
async function getMyServices(req,res,next) {
    try {
        const services = await skillsServicesService.getMyServices(req.user.userid);
        res.json(services);
    } catch (error) {
        next(error);
    }
}
async function addMyService(req,res,next) {
    try {
        const result = await skillsServicesService.addMyService(req.user.userid,req.body);
        res.status(201).json(result);
    } catch (error) {
        next (error);
    }

}
async function updateMyService(req,res,next) {
    try {
        const result = await skillsServicesService.updateMyService(req.user.userid,req.params.serviceId,req.body);
        res.json(result);
    } catch (error) {
        next(error);
    }
}
async function deleteMyService(req,res,next) {
    try {
        const result = await skillsServicesService.deleteMyService(req.user.userid,req.params.serviceId);
        res.json(result);
    } catch (error) {
        next (error);
    }
}
async function searchFreelancers(req,res,next) {
    try {
        const freelancers = await skillsServicesService.searchFreelancers(req.query);
        res.json(freelancers);
    } catch (error) {
        next (error);
    }
}
module.exports = {
    getSkills,
    getServices,
    getMySkills,
    addMySkill,
    updateMySkill,
    deleteMySkill,
    getMyServices,
    addMyService,
    updateMyService,
    deleteMyService,
    searchFreelancers
};
