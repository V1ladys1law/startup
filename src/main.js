import './assets/styles/style.sass'
import './assets/styles/tailwind.css'

// меню
const nav = document.querySelector('.navigation')
const overlay = document.querySelector('.overlay')

function toggleMenu(open) {
    nav.classList.toggle('active', open)
    overlay.classList.toggle('active', open)
    document.body.classList.toggle('lock', open)
}

document.querySelector('.burger').onclick = () => toggleMenu(true)
document.querySelector('.x').onclick = () => toggleMenu(false)
overlay.onclick = () => toggleMenu(false)
document.querySelectorAll('.navigation a').forEach(link => {
    link.onclick = () => toggleMenu(false)
})

// фільтр
function applyFilter(category) {
    document.querySelectorAll('.work').forEach(work => {
        work.classList.toggle('hide', category !== 'all' && work.dataset.category !== category)
    })

    localStorage.setItem('filter', category)
}

document.querySelectorAll('[data-filter]').forEach(link => {
    link.onclick = e => {
        e.preventDefault()
        applyFilter(link.dataset.filter)
    }
})

applyFilter(localStorage.getItem('filter') || 'all')

// слайдери
const team = document.querySelector('#team-slider .slider_track')
const clients = document.querySelector('#clients-slider .slider_track')

document.querySelector('.slider_next').onclick = () => team.append(team.firstElementChild)
document.querySelector('.slider_prev').onclick = () => team.prepend(team.lastElementChild)

setInterval(() => clients.append(clients.firstElementChild), 5000)

// відгуки
const quotes = document.querySelectorAll('.quote_item')
const dots = document.querySelectorAll('.dot')
let current = 0

function showQuote(index) {
    current = index
    quotes.forEach((quote, i) => quote.classList.toggle('active', i === index))
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index))
}

dots.forEach((dot, i) => {
    dot.onclick = () => showQuote(i)
})

setInterval(() => showQuote((current + 1) % quotes.length), 5000)
showQuote(0)

// кошик
const cart = document.querySelector('.cart')
const cartList = document.querySelector('.cart_list')
let items = JSON.parse(localStorage.getItem('cart')) || []

function renderCart() {
    let total = 0
    let html = ''

    items.forEach(item => {
        const work = document.getElementById(item.id)
        const title = work.querySelector('.work_title').textContent

        total += item.qty
        html += `
            <li class="cart_item" data-id="${item.id}">
                <img src="${work.querySelector('img').src}" alt="${title}">
                <div class="cart_info">
                    <h4>${title}</h4>
                    <p>${work.querySelector('.work_cat').textContent}</p>
                </div>
                <div class="cart_actions">
                    <div class="cart_counter">
                        <button class="cart_btn" data-action="minus" ${item.qty === 1 ? 'disabled' : ''}>−</button>
                        <span class="cart_qty">${item.qty}</span>
                        <button class="cart_btn" data-action="plus">+</button>
                    </div>
                    <button class="cart_remove" data-action="remove">×</button>
                </div>
            </li>
        `
    })

    cartList.innerHTML = html
    document.querySelector('.cart_total').textContent = total
    cart.classList.toggle('empty', total === 0)
    localStorage.setItem('cart', JSON.stringify(items))
}

document.querySelectorAll('.work_view').forEach(button => {
    button.onclick = () => {
        const id = button.closest('.work').id
        const item = items.find(i => i.id === id)

        if (item) item.qty++
        else items.push({ id, qty: 1 })

        renderCart()
    }
})

cartList.onclick = e => {
    const action = e.target.dataset.action

    if (!action) return

    const item = items.find(i => i.id === e.target.closest('li').dataset.id)

    if (action === 'plus') item.qty++
    if (action === 'minus') item.qty--
    if (action === 'remove') items = items.filter(i => i !== item)

    renderCart()
}

document.querySelector('.cart_open').onclick = () => {
    toggleMenu(false)
    cart.classList.add('active')
    document.body.classList.add('lock')
}

document.querySelector('.cart_close').onclick = () => {
    cart.classList.remove('active')
    document.body.classList.remove('lock')
}

document.querySelector('.cart_clear').onclick = () => {
    items = []
    renderCart()
}

renderCart()

// потрійний клік
const codeTitle = document.querySelector('#service-2 .service_title')

codeTitle.onclick = e => {
    if (e.detail !== 3) return

    document.querySelectorAll('.service_title').forEach(title => {
        if (title !== codeTitle) title.textContent = 'Hack this site'
    })
}