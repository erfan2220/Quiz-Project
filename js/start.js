
let LS_KEY = "quizStateSimple";


let categorySelect = document.getElementById("category");
let form = document.getElementById("start-form");

try{
    let old = JSON.parse(localStorage.getItem(LS_KEY));
    if (old && old.settings) {
        document.getElementById("amount").value = String(old.settings.amount || 10);
        document.getElementById("difficulty").value = old.settings.difficulty || "";
    }
}
catch(err){
}

//promise
//fulfilled
fetch("http://127.0.0.1:8000/api/categories/").then((res)=>{
    return res.json();
}).then((data)=>{
    let categories = (data && data.trivia_categories) || [];
    categories.forEach(category => {
        let opt = document.createElement("option");
        opt.value = category.id;
        opt.textContent = category.name;
        categorySelect.appendChild(opt)
    })
}).catch((err)=>{
    alert("error in receiving data", err)
})


form.addEventListener("submit", (e)=>{
    e.preventDefault();


    let amount = Number(document.getElementById("amount").value) || 10;
    let difficulty = document.getElementById("difficulty").value || "";
    let categoryId = categorySelect.value || "";
    let categoryName = categorySelect.selectedOptions[0]? categorySelect.selectedOptions[0].textContent : "";

    let state ={
        settings:{amount:amount , difficulty:difficulty , categoryId:categoryId , categoryName: categoryName},
        questions:[],
        currentIndex:0,
        score:0,
        answers:[],
        perQuestionSeconds:15
    }


    localStorage.setItem(LS_KEY, JSON.stringify(state));

    window.location.href = "./quiz.html";
})