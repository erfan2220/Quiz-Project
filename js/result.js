let LS_KEY = "quizStateSimple";


let finalElement = document.getElementById("final")
let listElement = document.getElementById("list");


function loadState(){
    try {
        return JSON.parse(localStorage.getItem(LS_KEY));
    }
    catch(_){
        return null;
    }

}


let state =loadState()


if(!state || !state.questions) {
    window.location.replace("./index.html");
} else {
    let total = state.questions.length;
    let score = state.score || 0;
    finalElement.textContent = "Your Score : " + score + "/" + total;

    listElement.innerHTML = ""
    state.questions.forEach(q => {
        let li = document.createElement("li");
        li.innerHTML = "<strong>" + q.question + "</strong><br> correct answer:" + q.correct_answer;
        listElement.appendChild(li);
    })


}