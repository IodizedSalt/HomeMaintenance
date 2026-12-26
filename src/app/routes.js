const express = require("express");
const router = express.Router();
const app = express()
const path = require("path") 
const fs = require("fs")

const recipeFunctions = require("./js/recipe_functions");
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
router.post("/dinner/recipe/comment/:filename", function (req, res) {

    const recipeDirectory = path.join(
        __dirname,
        "data/dinner/recipes"
    );

    const filename = path.basename(req.params.filename);

    if (!filename.endsWith(".json")) {
        return res.status(400).send("Invalid recipe filename");
    }

    const recipePath = path.join(recipeDirectory, filename);

    if (!fs.existsSync(recipePath)) {
        return res.status(404).send("Recipe not found");
    }

    try {

        recipeFunctions.addRecipeComment(
            recipePath,
            req.body.comment
        );

        return res.sendStatus(200);

    } catch (err) {

        console.error("Could not add recipe comment:", err);

        return res.status(500).send("Could not save comment");
    }
});

router.delete("/dinner/recipe/comment/:filename/:index", function (req, res) {

    const recipeDirectory = path.join(
        __dirname,
        "data/dinner/recipes"
    );

    const filename = path.basename(req.params.filename);
    const commentIndex = Number(req.params.index);

    if (!filename.endsWith(".json")) {
        return res.status(400).send("Invalid recipe filename");
    }

    if (!/^\d+$/.test(req.params.index)) {
        return res.status(400).send("Invalid comment index");
    }

    const recipePath = path.join(recipeDirectory, filename);

    if (!fs.existsSync(recipePath)) {
        return res.status(404).send("Recipe not found");
    }

    try {

        recipeFunctions.removeRecipeComment(
            recipePath,
            commentIndex
        );

        return res.sendStatus(200);

    } catch (err) {

        console.error("Could not remove recipe comment:", err);

        return res.status(500).send("Could not remove comment");
    }
});




// Specific recipe new page
router.get("/dinner/recipe/:title", function (req, res) {

    const normalizeTitle = function (title) {
        return title
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "")
            .replace(/['’]/g, "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "_")
            .replace(/^_+|_+$/g, "");
    };

    const normalizedTitle = normalizeTitle(req.params.title);

    const recipeDirectory = path.join(
        __dirname,
        "data/dinner/recipes"
    );

    let recipeFile = normalizedTitle + ".json";

    let recipePath = path.join(recipeDirectory, recipeFile);

    // If exact filename doesn't exist, find the best word match
    if (!fs.existsSync(recipePath)) {
        const titleWords = normalizedTitle.split("_");

        const files = fs.readdirSync(recipeDirectory)
            .filter(function (file) {
                return file.endsWith(".json");
            });

        const matches = files.map(function (file) {
            const fileWords = normalizeTitle(file.replace(/\.json$/, "")).split("_");

            const matchingWords = titleWords.filter(function (word) {
                return fileWords.includes(word);
            });

            return {
                file: file,
                score: matchingWords.length / titleWords.length
            };
        });

        matches.sort(function (a, b) {
            return b.score - a.score;
        });

        if (matches.length && matches[0].score >= 0.6) {
            recipeFile = matches[0].file;
            recipePath = path.join(recipeDirectory, recipeFile);
        }
    }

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
            recipeTitle: recipeTitle,
            recipeFile: path.basename(recipePath)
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