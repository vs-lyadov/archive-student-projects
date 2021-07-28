const { Router }                 = require('express');
const bcrypt                     = require('bcrypt');
const { check, validationResult} = require('express-validator');
const jwt                        = require('jsonwebtoken');
const config                     = require('config');

const router = Router();

const User = require('../models/User');

router.post(
    '/singup',
    [
        check('email', 'Некорректный адрес электронной почты.').isEmail(),
        check('password', 'Недопустимый пароль.').isLength({min: 6}),
    ],
    async (req,res) => {
     try {
         const errors = validationResult(req);

         if(!errors.isEmpty()){
             return res.status(400).json({
                 errors: errors.array(),
                 message: 'Данные не прошли проверку.'
             })
         }

         const {email, password} = req.body;
         const candidate = await User.findOne({email: email})

         if (candidate) {
             return res.status(422).json({message: "Данный адрес электронной почты уже зарегистрирован."})
         }

         const passwordHash = await bcrypt.hash(password, 12);
         const user = new User({email: email, passwordHash});

         await user.save();
         res.status(201).json({message: "Аккаунт зарегистрирован."});

     } catch (e) {
          res.status(500).json({ message: 'Ошибка на сервере.' });
     }
});

router.post(
    '/singin',
    [
        check('email', 'Некорректный адрес электронной почты.').normalizeEmail().isEmail(),
        check('password', 'Введите пароль.').exists(),
    ],
    async (req,res) => {
    try {
        const errors = validationResult(req);

        if(!errors.isEmpty()){
            return res.status(400).json({
                errors: errors.array(),
                message: 'Данные не прошли проверку.'
            })
        }

        const {email, password} = req.body;
        const user = await User.findOne({email});

        if(!user){
            return res.status(400).json({ message: 'Пользователь не найден. '});
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch) {
            return res.status(400).json({ message: "Ошибка авторизации."});
        }

        const token = jwt.sign({ userId: user.id }, config.get('jwtSecret'), { expiresIn: '1h'});
        return res.status(200).json({
            token,
            user: user.id,
            message: 'Авторизация успешна.'
        });

    } catch (e) {
        res.status(500).json({ message: 'Ошибка на сервере.' });
    }
});

module.exports = router;