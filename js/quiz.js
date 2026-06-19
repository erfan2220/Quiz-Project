let LS_KEY = "quizStateSimple";


let progressEl = document.getElementById("progress")
let scoreEl = document.getElementById("score")
let timerEl = document.getElementById("timer")
let qEl= document.getElementById("question")
let choicesEl = document.getElementById("choices")
let nextBtn = document.getElementById("next")
let emptyEl = document.getElementById("empty")

var state;
let timerId = null;
let timerLeft = 15;

const updateHeader = ()=>{
    let total = state.questions && state.questions.length ? state.questions.length : (state.settings.amount || 0);
    progressEl.textContent = "question" + (state.currentIndex+1) + "to" + total;
    scoreEl.textContent = "score" + state.score;
}


function shuffle(arr){
    let a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
        let j = Math.floor(Math.random() * (i + 1));
        let t = a[i];a[i]=a[j];a[j]=t;
    }

    return a
}


const showCorrectOnly = ()=>{
    clearTimer();
    let q = state.questions[state.currentIndex]

    Array.prototype.forEach.call(choicesEl.children , (li)=>{
        li.classList.add("disabled")
        if(li.textContent === q.correct_answer){
            li.classList.add("correct")
        }
    })

    state.answers.push({index:state.currentIndex , selected: null , correct:q.correct_answer})
    saveState()
    nextBtn.disabled = false

}

const clearTimer = ()=>{
    if(timerId) {clearInterval(timerId); timerId=null}
}

const startTimer=()=>{
    clearTimer();
    timerLeft = state.perQuestionSeconds || 15;
    timerEl.textContent = timerLeft;
    timerId = setInterval(()=>{
        timerLeft -=1;
        timerEl.textContent = timerLeft;
        if(timerLeft <= 0){
            showCorrectOnly();
        }

    },1000)
}










const loadState=()=>{
    try{
        return JSON.parse(localStorage.getItem(LS_KEY))
    }
    catch (error){
        alert("I get error")
    }
}

const saveState=()=>{
    localStorage.setItem(LS_KEY,JSON.stringify(state))
}

const fetchQuestions = (settings,onDone)=>{
    let url = "http://127.0.0.1:8000/api/questions/"
    url += "?amount=" + encodeURIComponent(settings.amount || 3);
    if(settings.categoryId) url +="&category=" + encodeURIComponent(settings.categoryId);
    if (settings.difficulty) url += "&difficulty=" + encodeURIComponent(settings.difficulty);

    fetch(url).then((res)=>{return res.json()}).
    then((data)=>{
        if(!data  || !data.results || !data.results.length){
            onDone([])
            return;
        }


        let qs = data.results.map((x)=>{
            let question = x.question;
            let correct = x.correct_answer;
            let incorrects = x.incorrect_answers;
            var choices = shuffle([correct].concat(incorrects));


            return {question:question,correct_answer:correct, incorrect_answers:incorrects , choices:choices}
        })
        onDone(qs)
    }).catch((error)=>{
        alert("error in getting questions",error)
        onDone([])
    })






}

const renderQuestion = ()=>{
    clearTimer()

    if(state.currentIndex >= state.questions.length){
        window.location.href = "./result.html"
        return;
    }

    let q = state.questions[state.currentIndex]
    qEl.textContent = q.question;
    choicesEl.innerHTML ="";
    nextBtn.disabled = true;
    q.choices.forEach((text)=>{
        var li = document.createElement("li");
        li.className= "choice";
        li.textContent = text;
        li.onclick = function (){

            if(nextBtn.disabled === false) return;

            //disabled all choices
            // Array.prototype.forEach.call(choicesEl.children,function (c){
            //     c.classList.add("disabled")
            // })

            let isCorrect = (text === q.correct_answer);
            if(isCorrect){
                li.classList.add("correct")
                state.score +=1
            }
            else{
                li.classList.add("wrong")
            }


            Array.prototype.forEach.call(choicesEl.children,function (c){
                if(c.textContent === q.correct_answer) c.classList.add("correct");
            })

            state.answers.push({index:state.currentIndex, selected:text, correct:q.correct_answer})
            saveState();



            nextBtn.disabled = false;
            clearTimer();
            updateHeader();
        }

        choicesEl.appendChild(li)
    })

    //timer start
    startTimer()
    updateHeader();

}


(
    function init(){
        state = loadState();
        if(!state || !state.settings){
            window.location.replace("./index.html")
            return;
        }

        if(!state.questions || !state.questions.length){
                fetchQuestions(state.settings, (qs)=>{
                    if(!qs.length){
                        emptyEl.style.display="block";
                        nextBtn.disabled = true;
                        return;
                    }

                    state.questions = qs;
                    state.currentIndex =0;
                    state.score =0;
                    state.answers=[];
                    saveState()
                    renderQuestion();
                })
        }
        else {
            renderQuestion()
        }


    nextBtn.onclick = function (){
            state.currentIndex++;
            saveState();
            renderQuestion();
    }


})();
