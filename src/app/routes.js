const express = require("express");
const router = express.Router();
const app = express()
const path = require("path") 
const fs = require("fs")


// app.use(express.static(path.join(__dirname, '/.', '')));
// app.use(express.static(path.join(__dirname, 'js')));
// app.use(express.static(path.join(__dirname, 'css')));
const command =  process.env.SCRIPT_TYPE
var env_type = ""
if(command == 'start'){
    env_type = 'DEV'
}else if(command == 'start_local_dev'){
    env_type = 'LOCAL'
}else{
    env_type = 'LOCAL'
}

const { createProxyMiddleware } = require('http-proxy-middleware');

// Dog
router.get("/piesku", function (req, res) {
    res.render(__dirname + '/html/piesku.ejs', {env_type});
});


// recipes/dinner
router.get("/dinner", function (req, res) {
    const dictionaryPath = path.join(
        __dirname,
        "data/dinner/utils/ingredients_dictionary.json"
    );

    const dictionary = JSON.parse(
        fs.readFileSync(dictionaryPath, "utf8")
    );

    res.render(
        path.join(__dirname, "html/recipes.ejs"),
        {
            env_type: env_type,
            ingredients: dictionary.ingredients.slice(0, 30),
            recipes: dictionary.recipes
        }
    );
});
// Specific recipe new page
router.get("/dinner/recipe/:title", function (req, res) {

    const recipeFile = req.params.title
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // Remove accents
        .replace(/['’]/g, "")            // Remove apostrophes
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")     // Replace spaces and punctuation
        .replace(/^_+|_+$/g, "")         // Remove leading/trailing underscores
        + ".json";

    const recipePath = path.join(
        __dirname,
        "data/dinner/recipes",
        recipeFile
    );

    console.log("Loading recipe:", recipeFile);

    if (!fs.existsSync(recipePath)) {
        return res.status(404).send("Recipe not found");
    }

    let recipeData;

    try {
        recipeData = JSON.parse(
            fs.readFileSync(recipePath, "utf8")
        );
    } catch (err) {
        console.error("Could not parse recipe:", recipePath, err);
        return res.status(500).send("Could not load recipe");
    }

    const recipeTitle = Object.keys(recipeData)[0];
    const recipe = recipeData[recipeTitle];

    res.render(
        path.join(__dirname, "html/dinner/recipe_overview.ejs"),
        {
            env_type: env_type,
            recipe: recipe,
            recipeTitle: recipeTitle
        }
    );
});

// notepad
router.get("/notepad", function (req, res) {
    res.render(__dirname + '/html/notepad.ejs', {env_type});
});


// house maintenance tasks.
router.get("/homemaintenance", function (req, res) {
    res.render(__dirname + '/html/homemaintenance.ejs', {env_type});
});

// Storskrald
router.get("/storskrald", function (req, res) {
    res.render(__dirname + '/html/storskrald.ejs', {env_type});
});


// error route.
router.get("/error", function (req, res) {
    res.sendFile(__dirname + '/img/blocked/PageBlocked.png');
});

module.exports = router;