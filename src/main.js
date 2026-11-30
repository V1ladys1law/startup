import './assets/styles/style.sass'
import './assets/styles/tailwind.css'

const burger = document.querySelector('.burger')
const nav = document.querySelector('.navigation')
const overlay = document.querySelector('.overlay')
const closeButton = document.querySelector('.x')
const navLinks = document.querySelectorAll('.navigation a')

function openMenu() {
    nav.classList.add('active')
    overlay.classList.add('active')
    document.body.classList.add('lock')
    burger.setAttribute('aria-expanded', 'true')
}

function closeMenu() {
    nav.classList.remove('active')
    overlay.classList.remove('active')
    document.body.classList.remove('lock')
    burger.setAttribute('aria-expanded', 'false')
}

burger.addEventListener('click', openMenu)
closeButton.addEventListener('click', closeMenu)
overlay.addEventListener('click', closeMenu)
navLinks.forEach(link => link.addEventListener('click', closeMenu))

const filters = document.querySelectorAll('[data-filter]')
const works = document.querySelectorAll('.work')

function applyFilter(category) {
    works.forEach(work => {
        const show = category === 'all' || work.dataset.category === category

        work.classList.toggle('hide', !show)
    })

    localStorage.setItem('filter', category)
}

filters.forEach(filter => {
    filter.addEventListener('click', e => {
        e.preventDefault()
        applyFilter(filter.dataset.filter)
    })
})

applyFilter(localStorage.getItem('filter') || 'all')

function initSlider(slider) {
    const track = slider.querySelector('.slider_track')
    const prev = slider.querySelector('.slider_prev')
    const next = slider.querySelector('.slider_next')
    const view = (slider.dataset.view || '4 2 1').split(' ')
    const delay = Number(slider.dataset.delay ?? 4000)
    const speed = 600
    let busy = false
    let timer

    Array.from(track.children).forEach(item => {
        const copy = item.cloneNode(true)

        copy.querySelectorAll('[id]').forEach(el => el.removeAttribute('id'))
        track.append(copy)
    })

    function setView() {
        let count = view[2]

        if (window.innerWidth >= 1024) count = view[0]
        else if (window.innerWidth >= 480) count = view[1]

        slider.style.setProperty('--per-view', count)
    }

    function slideNext() {
        if (busy) return
        busy = true

        const width = track.children[0].offsetWidth

        track.style.transition = `transform ${speed}ms ease`
        track.style.transform = `translateX(-${width}px)`

        setTimeout(() => {
            track.append(track.children[0])
            track.style.transition = 'none'
            track.style.transform = 'none'
            busy = false
        }, speed)
    }

    function slidePrev() {
        if (busy) return
        busy = true

        const width = track.children[0].offsetWidth

        track.style.transition = 'none'
        track.prepend(track.lastElementChild)
        track.style.transform = `translateX(-${width}px)`
        track.offsetWidth

        track.style.transition = `transform ${speed}ms ease`
        track.style.transform = 'none'

        setTimeout(() => {
            busy = false
        }, speed)
    }

    function start() {
        stop()

        if (delay > 0) timer = setInterval(slideNext, delay)
    }

    function stop() {
        clearInterval(timer)
    }

    prev?.addEventListener('click', slidePrev)
    next?.addEventListener('click', slideNext)
    slider.addEventListener('mouseenter', stop)
    slider.addEventListener('mouseleave', start)
    window.addEventListener('resize', setView)

    setView()
    start()
}

document.querySelectorAll('.slider').forEach(initSlider)

const quotes = document.querySelectorAll('.quote_item')
const dots = document.querySelectorAll('.dot')
let current = 0
let quoteTimer

function showQuote(index) {
    current = index

    quotes.forEach((quote, i) => quote.classList.toggle('active', i === index))
    dots.forEach((dot, i) => dot.classList.toggle('active', i === index))
}

function startQuotes() {
    clearInterval(quoteTimer)
    quoteTimer = setInterval(() => showQuote((current + 1) % quotes.length), 5000)
}

dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
        showQuote(i)
        startQuotes()
    })
})

showQuote(0)
startQuotes()

const cart = document.querySelector('.cart')
const cartOpen = document.querySelector('.cart_open')
const cartClose = document.querySelector('.cart_close')
const cartList = document.querySelector('.cart_list')
const cartTotal = document.querySelector('.cart_total')
const cartClear = document.querySelector('.cart_clear')

let items = JSON.parse(localStorage.getItem('cart')) || []

items = items.filter(item => document.getElementById(item.id))

function renderCart() {
    const total = items.reduce((sum, item) => sum + item.qty, 0)

    cartTotal.textContent = total
    cart.classList.toggle('empty', total === 0)

    cartList.innerHTML = items.map(item => {
        const work = document.getElementById(item.id)
        const title = work.querySelector('.work_title').textContent
        const category = work.querySelector('.work_cat').textContent
        const src = work.querySelector('img').src

        return `
            <li class="cart_item" data-id="${item.id}">
                <img src="${src}" alt="${title}">
                <div class="cart_info">
                    <h4>${title}</h4>
                    <p>${category}</p>
                </div>
                <div class="cart_actions">
                    <div class="cart_counter">
                        <button class="cart_btn" type="button" data-action="minus" aria-label="Remove one" ${item.qty === 1 ? 'disabled' : ''}>−</button>
                        <span class="cart_qty">${item.qty}</span>
                        <button class="cart_btn" type="button" data-action="plus" aria-label="Add one">+</button>
                    </div>
                    <button class="cart_remove" type="button" data-action="remove" aria-label="Remove from cart">×</button>
                </div>
            </li>
        `
    }).join('')
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(items))
    renderCart()
}

function addItem(id) {
    const item = items.find(i => i.id === id)

    if (item) item.qty++
    else items.push({ id, qty: 1 })

    saveCart()
}

function changeQty(id, step) {
    const item = items.find(i => i.id === id)

    item.qty = Math.max(1, item.qty + step)

    saveCart()
}

function removeItem(id) {
    items = items.filter(i => i.id !== id)
    saveCart()
}

document.querySelectorAll('.work_view').forEach(button => {
    button.addEventListener('click', () => {
        addItem(button.closest('.work').id)
    })
})

cartList.addEventListener('click', e => {
    const button = e.target.closest('button')

    if (!button) return

    const id = button.closest('.cart_item').dataset.id
    const action = button.dataset.action

    if (action === 'plus') changeQty(id, 1)
    if (action === 'minus') changeQty(id, -1)
    if (action === 'remove') removeItem(id)
})

cartOpen.addEventListener('click', () => {
    cart.classList.add('active')
    document.body.classList.add('lock')
})

cartClose.addEventListener('click', () => {
    cart.classList.remove('active')
    document.body.classList.remove('lock')
})

cartClear.addEventListener('click', () => {
    items = []
    saveCart()
})

renderCart()

const codeTitle = document.querySelector('#service-2 .service_title')
const serviceTitles = document.querySelectorAll('.service_title')

codeTitle.addEventListener('click', e => {
    if (e.detail !== 3) return

    serviceTitles.forEach(title => {
        if (title !== codeTitle) title.textContent = 'Hack this site'
    })
})