const recipeUtil = {

    addComment: function (recipeFile) {

        const commentInput = document.getElementById("recipe-comment");
        const status = document.getElementById("comment-status");

        const comment = commentInput.value.trim();

        if (!comment) {
            status.textContent = "Please enter a comment.";
            return;
        }

        if (comment.length > 1000) {
            status.textContent = "Comment is too long.";
            return;
        }

        fetch("/routes/dinner/recipe/comment/" + recipeFile, {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: new URLSearchParams({
                comment: comment
            })
        })
        .then(function (response) {

            if (!response.ok) {
                throw new Error("Could not save comment: " + response.status);
            }

            window.location.reload();

        })
        .catch(function (err) {

            console.error("Could not add comment:", err);
            status.textContent = "Could not save comment. Please try again.";

        });
    },

    removeComment: function (recipeFile, commentIndex) {

        if (!confirm("Are you sure you want to remove this comment?")) {
            return;
        }
    
        fetch("/routes/dinner/recipe/comment/" + recipeFile + "/" + commentIndex, {
            method: "DELETE"
        })
        .then(function (response) {
    
            if (!response.ok) {
                throw new Error("Could not remove comment: " + response.status);
            }
    
            window.location.reload();
    
        })
        .catch(function (err) {
            console.error("Could not remove comment:", err);
            alert("Could not remove comment. Please try again.");
        });
    }

};