const fs = require("fs");

function addRecipeComment(recipePath, comment) {

    if (!comment || typeof comment !== "string") {
        throw new Error("Invalid comment");
    }

    comment = comment.trim();

    if (!comment || comment.length > 1000) {
        throw new Error("Comment must be between 1 and 1000 characters");
    }

    const recipeData = JSON.parse(
        fs.readFileSync(recipePath, "utf8")
    );

    const recipeTitle = Object.keys(recipeData)[0];

    if (!recipeTitle) {
        throw new Error("Invalid recipe file");
    }

    const recipe = recipeData[recipeTitle];

    if (!Array.isArray(recipe.comments)) {
        recipe.comments = [];
    }

    recipe.comments.push(comment);

    fs.writeFileSync(
        recipePath,
        JSON.stringify(recipeData, null, 4) + "\n",
        "utf8"
    );
}

function removeRecipeComment(recipePath, commentIndex) {

    const recipeData = JSON.parse(
        fs.readFileSync(recipePath, "utf8")
    );

    const recipeTitle = Object.keys(recipeData)[0];

    if (!recipeTitle) {
        throw new Error("Invalid recipe file");
    }

    const recipe = recipeData[recipeTitle];

    if (!Array.isArray(recipe.comments)) {
        throw new Error("No comments found");
    }

    if (
        !Number.isInteger(commentIndex) ||
        commentIndex < 0 ||
        commentIndex >= recipe.comments.length
    ) {
        throw new Error("Invalid comment index");
    }

    recipe.comments.splice(commentIndex, 1);

    fs.writeFileSync(
        recipePath,
        JSON.stringify(recipeData, null, 4) + "\n",
        "utf8"
    );
}

module.exports = {
    addRecipeComment: addRecipeComment,
    removeRecipeComment: removeRecipeComment
};