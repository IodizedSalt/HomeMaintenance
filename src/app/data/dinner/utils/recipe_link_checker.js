const fs = require("fs");
const path = require("path");

const recipeDirectory = path.join(__dirname, "../recipes");

function normalizeTitle(title) {
    return title
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/['’]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_+|_+$/g, "");
}

function wordsMatch(word1, word2) {
    return word1 === word2 ||
        word1.replace(/s$/, "") === word2.replace(/s$/, "");
}

function findRecipeFile(title, files) {
    const normalizedTitle = normalizeTitle(title);

    // First try exact filename
    const exactFile = normalizedTitle + ".json";

    if (files.includes(exactFile)) {
        return {
            file: exactFile,
            score: 1,
            matches: [exactFile]
        };
    }

    // Otherwise use matching words
    const titleWords = normalizedTitle.split("_");

    const matches = files.map(function (file) {
        const fileWords = normalizeTitle(
            file.replace(/\.json$/, "")
        ).split("_");

        const matchingWords = titleWords.filter(function (word) {
            return fileWords.some(function (fileWord) {
                return wordsMatch(word, fileWord);
            });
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
        return {
            file: matches[0].file,
            score: matches[0].score,
            matches: matches.filter(function (match) {
                return match.score === matches[0].score;
            }).map(function (match) {
                return match.file;
            })
        };
    }

    return null;
}

function checkRecipes() {
    const files = fs.readdirSync(recipeDirectory)
        .filter(function (file) {
            return file.endsWith(".json");
        });

    const errors = [];

    files.forEach(function (file) {
        const recipePath = path.join(recipeDirectory, file);

        try {
            const recipeData = JSON.parse(
                fs.readFileSync(recipePath, "utf8")
            );

            const recipeTitle = Object.keys(recipeData)[0];

            if (!recipeTitle) {
                errors.push("INVALID RECIPE TITLE: " + file);
                return;
            }

            const result = findRecipeFile(recipeTitle, files);

            if (!result) {
                errors.push(
                    "BROKEN RECIPE LINK: " + recipeTitle +
                    " (source file: " + file + ")"
                );
                return;
            }

            if (result.matches.length > 1) {
                errors.push(
                    "AMBIGUOUS RECIPE LINK: " + recipeTitle +
                    " (matches: " + result.matches.join(", ") + ")"
                );
                return;
            }

            if (result.file !== file) {
                errors.push(
                    "WRONG RECIPE MATCH: " + recipeTitle +
                    " (source: " + file +
                    ", resolves to: " + result.file + ")"
                );
            }

        } catch (err) {
            errors.push(
                "INVALID JSON: " + file + " - " + err.message
            );
        }
    });

    if (errors.length) {
        console.log("Recipe link check: " + errors.length + " issue(s) found.");

        errors.forEach(function (error) {
            console.log(error);
        });
    } else {
        console.log("Recipe link check: All recipe links are valid.");
    }
}

checkRecipes();