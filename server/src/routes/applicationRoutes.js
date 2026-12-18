const express = require('express');
const ctrl = require('../controllers/applicationController');

const router = express.Router();

router.get('/', ctrl.list);
router.get('/stats', ctrl.stats); // must come before '/:id' so "stats" isn't treated as an id
router.get('/:id', ctrl.getOne);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
