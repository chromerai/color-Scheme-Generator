
let inputColorEl = document.getElementById("seed-color-input")
let inputTextEl = document.getElementById('seed-text-input')
let getSchemeBtn = document.getElementById("get-scheme-btn")
let selectSchemeEl = document.getElementById("scheme-select-menu")
let generatedSchemeEl = document.getElementById("generated-schemes")
let resetBtn = document.getElementById('reset-btn')

const base_url = "https://www.thecolorapi.com/scheme?"
const DEFAULT_COLOR = "#e22222"
const DEFAULT_SCHEME = "monochrome"
window.addEventListener('load', () => {
    let storedInput = localStorage.getItem('colorInput')
    if(storedInput) {
        storedInput = JSON.parse(storedInput).toUpperCase();
        inputTextEl.value = storedInput
        inputColorEl.value = storedInput
        selectSchemeEl.value = DEFAULT_SCHEME
        GenerateColorScheme()
    }
    else {
        inputTextEl.value = ""
        inputColorEl.value = DEFAULT_COLOR
        GenerateColorScheme()
    }
    
})

inputTextEl.addEventListener('input', (e) => {

    let value = e.target.value;
    if(!value.startsWith('#'))
        value = '#' + value.replace(/#/g, '')

    value = value.replace(/[^#0-9A-F]/gi, '')

    if(value.length > 7)
        value = value.substring(0, 7);

    e.target.value = value;

    if (/^#[A-F0-9]{6}$/i.test(value)) {
        inputColorEl.value = value;
    } else if(value.length === 1){
        inputColorEl.value = DEFAULT_COLOR
        inputTextEl.value = ''
    }
})

inputColorEl.addEventListener('input', () => {
    inputTextEl.value = inputColorEl.value;
})

getSchemeBtn.addEventListener("click", GenerateColorScheme)

function GenerateColorScheme() {
    localStorage.setItem("colorInput", JSON.stringify(inputColorEl.value))

    let apiHexParameter = inputColorEl.value.trim().toUpperCase().replace('#', '')

    let final_url = base_url + `hex=${apiHexParameter}&mode=${selectSchemeEl.value}&count=5`
    fetch(final_url).then(res => res.json()).then(data => {
        console.log(data)
        if(data.seed.hex.clean === apiHexParameter){
            getColors(data.colors)
        }
    })
}

function getColors(ColorObjects) {
    let palleteArray = []
    ColorObjects.forEach(color => {
        palleteArray.push(color.hex.value);
    })

    renderScheme(palleteArray)
}

function renderScheme(palleteArray){
    generatedSchemeEl.innerHTML = palleteArray.map(color => {
        return `<div class="color-column">
        <div class="color-bar" id="${color.replace('#','')}"></div>
        <p class="color-hex-code" id="${color.replace('#', '')}">${color}</p>
        </div>`
    }).join("")

    document.querySelectorAll('.color-bar').forEach(bar => {
        const hexCode = bar.id
        bar.style.backgroundColor = `#${hexCode}`
    })
}

generatedSchemeEl.addEventListener("click", (event) => {
    copyHexToClipboard(event)
})

async function copyHexToClipboard(event) {
    let colorId = event.target.id;
    try {
        await navigator.clipboard.writeText(`#${colorId}`)
        const confirmationMsg = document.getElementById("confirmation-msg")

        confirmationMsg.textContent = "Copied!"

        confirmationMsg.style.left = `${event.clientX + 10}px`;
        confirmationMsg.style.top = `${event.clientY + 10}px`;

        confirmationMsg.classList.remove('error')
        confirmationMsg.classList.add("success", "show")

        setTimeout(() => {
            confirmationMsg.classList.remove("show")
        }, 2000);

    } catch (err) {
        console.error(err)
        
        const confirmationMsg = document.getElementById("confirmation-msg")

        confirmationMsg.textContent = `Failed To copy: "#${colorId}"`;

        confirmationMsg.style.left = `${event.clientX + 10}px`;
        confirmationMsg.style.top = `${event.clientY + 10}px`;

        confirmationMsg.classList.remove('success')
        confirmationMsg.classList.add("error", "show")

        setTimeout(() => {
            confirmationMsg.classList.remove("show")
        }, 2000);
    }
}

resetBtn.addEventListener('click', () => {
    localStorage.removeItem('colorInput')
    inputTextEl.value = ''
    inputColorEl.value = DEFAULT_COLOR
    selectSchemeEl.value = DEFAULT_SCHEME
    GenerateColorScheme()
})
