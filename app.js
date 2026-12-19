import HashTable from "./structures/HashTable.js";
import AVLTree from "./structures/AVLTree.js";
import SingleLinkedList from "./structures/LinkedList.js";

//Màn hình đăng nhập
const loginForm = document.querySelector('#login-form')
const loginScreen = document.querySelector('#login-screen')
const mainScreen = document.querySelector('#main-screen')
const loginId = document.querySelector('#form__id')
const loginPassword = document.querySelector('#form__password')
const submit = document.querySelector('#submit')
const inputs = document.querySelectorAll('.form__input') 
const errorId = loginId.parentElement.querySelector('.form__message')
const errorPassword = loginPassword.parentElement.querySelector('.form__message')
const loginManager = {
    admin: {
        id: 'Thiên',
        password: 'DH52400816'
    },

    login(id, password){
        const result = {
            success: false,
            errors: {
                id: '',
                password: ''
            }
        }
        if(id !== this.admin.id){
            result.errors.id = 'Mã quản trị viên không hợp lệ!'
        }
        if(password !== this.admin.password){
            result.errors.password = 'Mật khẩu không hợp lệ!'
        }
        result.success = !result.errors.id && !result.errors.password
        return result
    },

    logout(){
        loginForm.reset()
        errorId.textContent = ''
        errorPassword.textContent = ''

        submit.disabled = true
        submit.classList.add('form__submit--disabled')

        mainScreen.classList.remove('active')
        loginScreen.classList.add('active')
    }
    
}

const infos = [
    {
        input: loginId,
        error: errorId,
        value: 'id',
    },
    {
        input: loginPassword,
        error: errorPassword,
        value: 'password',
    }
]

inputs.forEach(input => {
    input.addEventListener('input', () => {
        submit.disabled = [...inputs].some(input => {return input.value.trim() === ''})
        submit.classList.toggle('form__submit--disabled', submit.disabled)
    })
})

loginForm.addEventListener('submit', handleLoginSelection)

function handleLoginSelection(e){
    e.preventDefault()
    const result = loginManager.login(loginId.value, loginPassword.value)

    infos.forEach(info => {
        info.error.textContent = result.errors[info.value]
    })
    if(result.success){
        alert('Chào mừng quay trở lại')
        loginScreen.classList.remove('active')
        mainScreen.classList.add('active')
    }
}

//Đăng xuất
const logout = document.querySelector('.log-out--btn')
logout.addEventListener('click', handleLogoutSelection)

function handleLogoutSelection(e){
    e.preventDefault()
    loginManager.logout()
}

//Màn hình chính
let books = []
let readers = []
let loans = []
let readerHash = new HashTable(50)
let loanList = new SingleLinkedList()
let bookHash = new HashTable(50)
let bookTree = new AVLTree()
let currentAction = 'add';
let currentBookId = null;

const modal = document.querySelector('.modal');
const modalContents = document.querySelectorAll('.modal__content');

function openModal(type) {
    modalContents.forEach(content => {
        content.classList.remove('active');
    });

    const selectedContent = document.querySelector(`.modal--${type}`);

    if (!selectedContent) return;

    selectedContent.classList.add('active');
    modal.classList.add('open');
}

function closeModal() {
    modal.classList.remove('open');

    modalContents.forEach(content => {
        content.classList.remove('active');
    });
}

modal.addEventListener('click', (e) => {
    if (
        e.target.closest('.modal__close') ||
        e.target.classList.contains('modal__overlay')
    ) {
        closeModal();
    }
});


function mergeSort(arr,compare ,order){
    if(arr.length < 2) return arr
    const mid = Math.floor(arr.length / 2)
    const leftArr = arr.slice(0, mid)
    const rightArr = arr.slice(mid)
    return merge(mergeSort(leftArr,compare, order), mergeSort(rightArr,compare, order), compare, order)
}

function merge(leftArr, rightArr, compare, order){
    const sortedArr = []
    while(leftArr.length && rightArr.length){
        const leftValue = leftArr[0][compare]
        const rightValue = rightArr[0][compare]
        if(order === 'asc'){
            if(leftValue <= rightValue){
                sortedArr.push(leftArr.shift())
            }else{
                sortedArr.push(rightArr.shift())
            }
        }else{
            if(leftValue > rightValue){
                sortedArr.push(leftArr.shift())
            }else{
                sortedArr.push(rightArr.shift())
            }
        }
    }
    return [...sortedArr, ...leftArr, ...rightArr]
}

// Quản lý sách
const addBookBtn = document.querySelector('.add-book-btn')
const bookTable = document.querySelector('.management-data tbody')
const modalTitleBook = document.querySelector('.modal--book .modal__title')
const bookForm = document.querySelector('#book-form')
const searchInput = document.getElementById('management');
const searchBtn = document.querySelector('.function__item-btn');
const categoryInput = document.getElementById('management-category');
const fromYearInput = document.getElementById('management-from-year');
const toYearInput = document.getElementById('management-to-year');
addBookBtn.addEventListener('click', () => {
    currentAction = 'add'
    currentBookId = null
    bookForm.reset();
    document.getElementById('bookid').disabled = false
    modalTitleBook.textContent = 'Thêm sách';
    openModal('book')
})
const bookManager = {
    init(){
        const newBookHash = new HashTable(50)
        const newBookTree = new AVLTree()

        let ids = new Set()

        for(let book of books){
            if(typeof book.id !== 'string' || book.id.trim() === '' || !book.id){
                console.log('Mã sách không hợp lệ');
                return false
            }
            const id = String(book.id).trim()

            if(ids.has(id)){
                console.log("Mã trùng không thể thêm")
                return false
            }

            ids.add(id)
            const hashAdded = newBookHash.put(id, book)
            const avlAdded = newBookTree.insert(id, book)

            if(!hashAdded || !avlAdded){
                console.log("Không thể khởi tạo dữ liệu!");
                return false
            }

        }
        bookHash = newBookHash
        bookTree = newBookTree

        return true
    },

    render(bookList = this.getAllBooks()){
        let i = 0;
        const allBooks = this.getAllBooks();

        const html = bookList.map(book => {
            return `
                <tr>
                    <td>${++i}</td>
                    <td>${book.id}</td>
                    <td>${book.title}</td>
                    <td>${book.author}</td>
                    <td>${book.category}</td>
                    <td>${book.publishedYear}</td>
                    <td>${book.quantity}</td>
                    <td>${book.available}</td>
                    <td>
                        <button class="management-btn management-btn--edit" data-id="${book.id}">
                            <i class="fa-regular fa-pen-to-square management-btn__icon "></i>
                        </button>
                        <button class="management-btn management-btn--delete" data-id="${book.id}">
                            <i class="fa-solid fa-trash-can management-btn__icon "></i>
                        </button>
                    </td>
                </tr>
            `;
        });

        bookTable.innerHTML = html.length > 0 ? html.join('') : '<tr><td colspan="9">Không tìm thấy sách phù hợp!</td></tr>';
    },

    handleEvent(){
        bookTable.addEventListener('click', function(e){
            const editBtn = e.target.closest('.management-btn--edit')
            const deleleBtn = e.target.closest('.management-btn--delete')
            
            //Sửa sách
            if(editBtn){
                let editId = editBtn.dataset.id;
                let book = bookManager.searchBook(editId)
                if(book){
                    currentAction = 'edit';
                    currentBookId = editId;

                    document.getElementById('bookid').value = book.id
                    document.getElementById('bookid').disabled = true;
                    document.getElementById('bookname').value = book.title;
                    document.getElementById('bookauthor').value = book.author;
                    document.getElementById('bookcategory').value = book.category;
                    document.getElementById('bookyear').value = book.publishedYear;
                    document.getElementById('bookquantity').value = book.quantity;

                    modalTitleBook.textContent = 'Sửa sách'
                    openModal('book')
                }
            }

            //Xóa sách
            if(deleleBtn){
                let deleteId = deleleBtn.dataset.id;
                if(confirm('Bạn có chắc muốn xóa sách này không?')){
                    if(bookManager.deleteBook(deleteId)){
                        bookManager.render()
                        alert('Xóa sách thành công')
                    }else{
                        alert('Sách đang có người mượn, không thể xóa!')
                    }
                }
            }

        })
        bookForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const bookId = document.getElementById('bookid').value;
            
            let newBook = {
                id: bookId,
                title: document.getElementById('bookname').value,
                author: document.getElementById('bookauthor').value,
                category: document.getElementById('bookcategory').value,
                publishedYear: Number(document.getElementById('bookyear').value),
                quantity: Number(document.getElementById('bookquantity').value),
                available: Number(document.getElementById('bookquantity').value)
            };

            let isSuccess = false;
            
            //Thêm sách
            if(currentAction === 'add'){
                newBook.available = newBook.quantity;
                isSuccess = this.addBook(newBook);

                if(!isSuccess){
                    alert('Thêm sách thất bại!');
                    return;
                }

                alert('Thêm sách thành công!');
            }

            // Sửa sách
            else if(currentAction === 'edit'){
                isSuccess = this.updateBook(currentBookId, newBook);

                if(!isSuccess){
                    alert('Cập nhật sách thất bại!');
                    return;
                }

                alert('Cập nhật sách thành công!');
            }
            bookManager.render();
            bookForm.reset();
            document.getElementById('bookid').disabled = false;
            currentAction = 'add';
            currentBookId = null;
            modalTitleBook.textContent = 'Thêm sách';
            closeModal();
        });
        searchBtn.addEventListener('click', (e) => {
            e.preventDefault()
            const keyword = searchInput.value.trim();
            const category = categoryInput.value.trim();
            const fromYear = fromYearInput.value.trim();
            const toYear = toYearInput.value.trim();

            if(fromYear !== '' && toYear !== '' && Number(fromYear) > Number(toYear)){
                alert('Năm bắt đầu không được lớn hơn năm kết thúc!');
                return;
            }

            if(keyword !== ''){
                const bookFound = this.searchBook(keyword);

                if(bookFound){
                    this.render([bookFound]);
                    return;
                }

                const booksFound = this.findByAuthorOrBook(keyword);

                if(booksFound){
                    this.render(booksFound);
                }else{
                    this.render([]);
                }

                return;
            }
            if(category !== '' || fromYear !== '' || toYear !== ''){
                const booksFound = this.bookFilter({
                    category: category,
                    fromYear: fromYear === '' ? '' : Number(fromYear),
                    toYear: toYear === '' ? '' : Number(toYear)
                });

                this.render(booksFound);
                return;
            }
            if(keyword === ''){
                this.render();
            }
        });
    },


    addBook(bookAdded){
        if(!bookAdded || typeof bookAdded !== 'object' || Array.isArray(bookAdded)){
            console.log("Dữ liệu không hợp lệ!");
            return false
        }else if(typeof bookAdded.id !== 'string' || bookAdded.id.trim() === ''){
            console.log('Mã sách không hợp lệ!');
            return false
        }
        const id = bookAdded.id
        if(bookHash.get(id) !== null){
            console.log('Mã trùng không thể thêm!');
            return false
        }
        if(!Number.isInteger(bookAdded.quantity) || !Number.isInteger(bookAdded.available) || bookAdded.quantity <= 0 || bookAdded.available < 0 || bookAdded.quantity < bookAdded.available){
            console.log('Số lượng không đạt yêu cầu!');
            return false
        }
        const checkHash = bookHash.put(bookAdded.id, bookAdded)
        if(!checkHash){
            console.log('Không thể thêm vào HashTable!')
            return false
        }
        const checkTree = bookTree.insert(bookAdded.id, bookAdded)
        if(!checkTree){
            bookTree.remove(bookAdded.id)
            console.log('Không thể thêm dữ liệu vào AVLTree')
            return false
        }
        books.push(bookAdded)
        const isSuccess = app.saveData()
        if(!isSuccess){
            books.pop()
            bookHash.remove(bookAdded.id)
            bookTree.remove(bookAdded.id)
            console.log('Thêm sách thất bại')
            return false
        }
        console.log("Thêm sách thành công!")
        return true
    },

    searchBook(bookId){
        if(typeof bookId !== 'string' || bookId.trim() === ''){
            console.log('Chưa truyền id của sách cần tìm');
            return null
        }
        const isFound = bookTree.search(bookId.trim())
        if(isFound){
            console.log("Tìm thành công")
        }else{
            console.log("Tìm thất bại");
        }       
        return isFound   
    },

    updateBook(id, newData){
        const oldData = bookHash.get(id)
        if(!oldData){
            console.log('Không tìm thấy mã sách');
            return false
        }else if(typeof newData !== 'object' || Array.isArray(newData) || newData === null){
            console.log("Dữ liệu truyền vào không hợp lệ!")
            return false
        }else if('id' in newData && newData.id !== id ){
            console.log('Không được thay đổi ID')
            return false
        }else if(Object.keys(newData).length === 0){
            console.log('Không có dữ liệu cần cập nhật')
            return false
        }
        let updatedBook = {...oldData, ...newData, id}
        const index = books.findIndex((book) => {return book.id === id})
        if(!Number.isInteger(updatedBook.quantity) || !Number.isInteger(updatedBook.available) ||updatedBook.quantity < 0 || updatedBook.available < 0 || updatedBook.available > updatedBook.quantity){
            console.log('Số lượng không đạt yêu cầu!');
            return false
        }
        if(index === -1){
            console.log('Không tìm thấy sách trong danh sách!')
            return false
        }
        const checkHash = bookHash.update(id, updatedBook)
        if(!checkHash){
            console.log('Không thể cập nhật dữ liệu HashTable');
            return false
        }
        const checkTree = bookTree.update(id, updatedBook)
        if(!checkTree){
            bookTree.update(id, oldData)
            console.log('Không thể cập nhật dữ liệu AVLTree')
            return false
        }
        books[index] = updatedBook
        const isSuccess = app.saveData()
        if(!isSuccess){
            books[index] = oldData
            bookHash.update(id, oldData)
            bookTree.update(id, oldData)
            console.log('Cập nhật sách thất bại!')
            return false
        }
        console.log('Cập nhật sách thành công!')
        return true
    },

    deleteBook(deleteId){
        if(typeof deleteId !== 'string' || deleteId.trim() === ''){
            console.log('Mã sách không hợp lệ');
            return false
        }
        const isFound = loanList.findIf(loan => {return deleteId === loan.bookId && loan.status === 'borrowing'})
        if(isFound){
            console.log('Sách đang có người mượn!');
            return false
        }
        const index = books.findIndex(book => {return book.id === deleteId})
        if(index === -1){
            console.log('Không tìm thấy sách!');
            return false
        }
        const book = books[index]
        const checkHash = bookHash.remove(deleteId)
        if(!checkHash){
            console.log('Không thể xóa dữ liệu của HashTable');
            return false
        }
        const checkTree = bookTree.remove(deleteId)
        if(!checkTree){
            bookHash.put(deleteId, book)
            console.log('Không thể xóa dữ liệu của AVLTree');
            return false
        }
        books.splice(index, 1)
        const isSuccess = app.saveData()
        if(!isSuccess){
            books.splice(index, 0, book)
            bookHash.put(deleteId, book)
            bookTree.insert(deleteId, book)
            console.log('Xóa sách thất bại!');
            return false
        }
        console.log("Xóa sách thành công!")
        return true
    },

    getAllBooks(){
        return books.map(book => {
            return {...book}
        })
    },

    findByAuthorOrBook(char){
        let count = 0
        char = String(char).trim().toLowerCase()
        const bookFound = books.filter(book => {
            const findByTitle = book.title.trim().toLowerCase().indexOf(char) 
            const findByAuthor = book.author.trim().toLowerCase().indexOf(char)  
            if(findByAuthor !== -1 || findByTitle !== -1){
                count++
            }                                            
            return findByAuthor !== -1 || findByTitle !== -1
        })
        if(count !== 0 ){
            console.log('Hiển thị',count, 'kết quả cho',char)
            return bookFound
        }else{
            console.log('Hiển thị',count, 'kết quả cho',char)
            return false
        }
    },

    bookFilter({category = '', fromYear = '', toYear=''} = {}){
        category = String(category).trim().toLowerCase()
        const bookFilter = books.filter(book => {
            const matchCategory = category === '' || (typeof book.category === 'string' && book.category.trim().toLowerCase() === category)
            const matchFromYear = fromYear === '' || (typeof book.publishedYear === 'number' && book.publishedYear >= fromYear)
            const matchToYear = toYear === '' || (typeof book.publishedYear === 'number' && book.publishedYear <= toYear)
            return matchCategory && matchFromYear && matchToYear
        })
        console.log(bookFilter)
        return bookFilter
    },

    sortBooks(compare, order){
        return mergeSort(books, compare, order)
    },

    start(){
        const isSuccess = this.init()
        if(!isSuccess){
            return false
        }
        this.render()
        this.handleEvent()
        return true
    }
}

// Quản lý phiếu mượn/trả
const addLoanBtn = document.querySelector('.add-loan-btn');
const loanTable = document.querySelector('.management-data--loan tbody');
const loanForm = document.querySelector('#loan-form');
const returnForm = document.querySelector('#return-form')
const loanReturnBtn = document.querySelector('.loan__return-btn')
const loanBody = document.querySelector('.table-loan-body')
const searchLoanBtn = document.querySelector('.function__item-btn--loan')
const searchLoanInput = document.getElementById('function__loan')
let currentLoanAction = 'loan';
addLoanBtn.addEventListener('click', () => {
    currentLoanAction = 'loan'
    returnForm.classList.remove('active')
    loanForm.classList.add('active')
    loanForm.reset()
    
    openModal('loan')
})
const loanManager = {
    init(){
        const newLoanList = new SingleLinkedList()
        let ids = new Set()

        for(let loan of loans){
            if(typeof loan.id !== 'string' || loan.id.trim() === '' || !loan.id){
                console.log('Mã mượn sách không hợp lệ');
                return false
            }
            const id = String(loan.id).trim()
            if(ids.has(id)){
                console.log('Mã mượn đã tồn tại');
                return false
            }
            ids.add(id)
            const linkAdded = newLoanList.addLast(loan)
            if(!linkAdded){
                console.log('Xảy ra lỗi khi khởi tạo');
                return false
            }
        }
        loanList = newLoanList
        return true
    },

    handleEvent(){
        loanTable.addEventListener('click', (e) => {
            const returnBtn = e.target.closest('.loan__return-btn')
            
            if(returnBtn) {
                const row = returnBtn.closest('tr')
                const loanId = row.cells[1].textContent.trim()
                const loan = this.searchLoanId(loanId)
                if(!loan || loan.status === 'returned') return
                loanForm.classList.remove('active')
                returnForm.classList.add('active')
                returnForm.reset()
                document.getElementById('returnloanid').value = loan.id
                const today = new Date().toLocaleDateString('sv-SE');
                document.getElementById('returnDate').value = today;
                const lateFee = this.lateFee(loan, today);
                document.getElementById('late-fee').value = lateFee;
                openModal('loan')
            }
        })
        loanForm.addEventListener('submit', (e) => {
            e.preventDefault()

            const loanReader = document.getElementById('loanreader').value
            const loanBook = document.getElementById('loanbook').value
            const loanQuantity = Number(document.getElementById('loanquantity').value)
            let isSuccess = false
            
            if(currentLoanAction === 'loan'){
                isSuccess = loanManager.bookBorrowed(loanReader, loanBook, loanQuantity)
                if(!isSuccess){
                    alert('Tạo phiếu mượn thất bại!')
                    return
                }
                alert('Tạo phiếu mượn thành công!')
            }
            loanManager.loanRender()
            loanForm.reset()
            currentLoanAction = 'add'
            closeModal();
        })

        returnForm.addEventListener('submit', (e) => {
            e.preventDefault();

            const loanId = document.getElementById('returnloanid').value;
            const returnDate = document.getElementById('returnDate').value;

            const isSuccess = this.bookReturned(returnDate, loanId);

            if (!isSuccess) {
                alert('Trả sách thất bại!');
                return;
            }

            alert('Trả sách thành công!');

            this.loanRender();
            this.render();

            returnForm.reset();
            closeModal();
        });

        //Tìm kiếm theo mã phiếu
        searchLoanBtn.addEventListener('click', (e) => {
            e.preventDefault()

            const keyword = searchLoanInput.value.trim()
            if(keyword !== ''){
                const loanFound = loanManager.searchLoanId(keyword)
                if(loanFound){
                    loanManager.loanRender([loanFound])
                    return
                }
            }else if(keyword === ''){
                loanManager.loanRender()
            }
            return
        })
    },

    searchLoanId(id){
        if(typeof id !== 'string' || id.trim() === ''){
            console.log('Vui lòng nhập mã phiếu mượn');
            return false
        }
        const isFound = this.getAllLoans().find(loan => {return loan.id === id})

        if(isFound){
            console.log('Tìm thành công')
        }else{
            console.log('Tìm thất bại')
        }
        return isFound
    },

    loanRender(loanIdList = this.getAllLoans()){
        let i = 0
        const html  = loanIdList.map(loan => {
            const loanReader = readers.find(reader => {return reader.id === loan.readerId})
            console.log(loanReader);
            
            const loanBook = books.find(book => {return book.id === loan.bookId})
            
            return `
                <tr>
                    <td>${++i}</td>
                    <td>${loan.id}</td>
                    <td>${loanReader ? loanReader.name : undefined }</td>
                    <td>${loanBook ? loanBook.title : undefined}</td>
                    <td>${loan.borrowDate}</td>
                    <td>${loan.dueDate}</td>
                    <td>${loan.status}</td>
                    <td>
                        <button class="loan__return-btn">Trả sách</button>
                    </td>
                </tr>
            `
        })
        loanBody.innerHTML = html.join('')
        
    },

    render(){
        // Thống kê sách quá hạn chưa trả
        const overdueLoans = this.overDueDaysList();
        const overdueBody = document.getElementById('overdue-loans-body');

        if(overdueBody){
            overdueBody.innerHTML = overdueLoans.length
                ? overdueLoans.map((loan, index) => {
                    const reader = readers.find(r => r.id === loan.readerId);
                    const book = books.find(b => b.id === loan.bookId);
                    const overdueDays = this.overdueDays(loan.dueDate);
                    return `
                        <tr>
                            <td>${index + 1}</td>
                            <td>${loan.id}</td>
                            <td>${reader ? reader.name : 'Không xác định'}</td>
                            <td>${book ? book.title : 'Không xác định'}</td>
                            <td>${loan.borrowDate}</td>
                            <td>${loan.dueDate}</td>
                            <td>${overdueDays} ngày</td>
                        </tr>
                    `;
                }).join('')
                : '<tr><td colspan="7">Không có phiếu quá hạn!</td></tr>';
        }

        // Xếp hạng sách được mượn nhiều nhất
        const popularBooks = this.popularBooksList();
        const bookBody = document.getElementById('popular-books-body');

        if(bookBody){
            bookBody.innerHTML = popularBooks.map((item, index) => {
                const book = books.find(b => b.id === item.bookId);

                if(!book) return '';

                return `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${book.title}</td>
                        <td>${book.author}</td>
                        <td>${book.category}</td>
                        <td>${item.count}</td>
                    </tr>
                `;
            }).join('') || '<tr><td colspan="5">Chưa có dữ liệu!</td></tr>';
        }

        // Xếp hạng độc giả mượn nhiều nhất
        const popularReaders = this.mostLoanReader();
        const readerBody = document.getElementById('popular-readers-body');

        if(readerBody){
            readerBody.innerHTML = popularReaders.map((item, index) => {
                const reader = readers.find(r => r.id === item.readerId);

                if(!reader) return '';

                return `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${reader.name}</td>
                        <td>${item.count}</td>
                    </tr>
                `;
            }).join('') || '<tr><td colspan="3">Chưa có dữ liệu!</td></tr>';
        }

        return true;
    },

    generateLoanId(){
        let maxId = 0
        for(let loan of loans){
            const number = Number(loan.id.slice(2))
            if(number>maxId){
                maxId = number
            }
        }
        const nextId = maxId + 1
        if(nextId < 10){
            return 'PM00' + nextId
        }else if(nextId < 100){
            return 'PM0' + nextId
        }else{
            return 'PM' + nextId
        }
    },

    bookBorrowed(loanReader, loanBook, borrowedQuantity = 1){
        if(typeof loanReader !== 'string' || !loanReader  || loanReader.trim() === ''){
            console.log('Đọc giả không hợp lệ!');
            return false
        }
        if(typeof loanBook !== 'string' || !loanBook || loanBook.trim() === ''){
            console.log('Sách mượn không hợp lệ');
            return false
        }
        if(!Number.isInteger(borrowedQuantity) || borrowedQuantity <= 0){
            console.log('Số lượng mượn không hợp lệ');
            return false
        }
        loanReader = loanReader.trim().toLowerCase()
        loanBook = loanBook.trim().toLowerCase()
        const findReader = readers.find(reader => {
            return reader.name.trim().toLowerCase() === loanReader 
        })
        if(!findReader){
            console.log('Đọc giả không tồn tại!');
            return false
        }
        const findBook = books.find(book => {
            return book.title.trim().toLowerCase() === loanBook && book.available >= borrowedQuantity
        })
        if(!findBook){
            console.log('Sách cần mượn tạm hết');
            return false
        }

        const id = this.generateLoanId()

        const now = new Date()
        const borrowDate = now.toLocaleDateString('sv-SE')
        const due = new Date(now)
        due.setDate(due.getDate() + 10)
        const dueDate = due.toLocaleDateString('sv-SE')
        
        const loanItem = {id,
            readerId: findReader.id,
            bookId: findBook.id,
            borrowDate,
            dueDate,
            borrowedQuantity,
            returnDate: null,
            status: 'borrowing'
        }
        
        const linkAdded = loanList.addLast(loanItem)
        if(!linkAdded){
            console.log('Không thể thêm phiếu mượn vào LoanList');
            return false
        }
        findBook.available -= borrowedQuantity
        loans.push(loanItem)
        const isSuccess = app.saveData()
        if(!isSuccess){
            findBook.available += borrowedQuantity
            loans.pop()
            loanList.removeIf(loan => loan.id === id)
            console.log('Tạo phiếu mượn thất bại');
            return false
        }
        console.log('Tạo phiếu mượn thành công');
        return true
    },

    lateFee(loan, returnDateStr) {
        const dueTime = Date.parse(loan.dueDate);
        const returnTime = Date.parse(returnDateStr);

        const overdueDays = Math.max(
            0,
            Math.floor((returnTime - dueTime) / 86400000)
        );

        return 4000 * loan.borrowedQuantity * overdueDays;
    },

    overdueDays(dueDate) {
        const dueTime = Date.parse(dueDate);

        const today = new Date().toLocaleDateString('sv-SE');
        const todayTime = Date.parse(today);

        return Math.max(
            0,
            Math.floor((todayTime - dueTime) / 86400000)
        );
    },

    bookReturned(returnDateStr, loanId){
        if(typeof returnDateStr !== 'string' || returnDateStr.trim() === ''){
            console.log('Ngày trả không hợp lệ!');
            return false
        }
        if(!loanId || typeof loanId !== 'string' || loanId.trim() === ''){
            console.log('ID phiếu mượn không hợp lệ!');
            return false
        }
        loanId = loanId.trim()
        const dateParts = returnDateStr.split('-')
        if(dateParts.length !== 3){
            console.log('Ngày trả không đúng định dạng!');
            return false
        }
        const [year, month, day] = dateParts.map(Number)
        /**
         * UTC mặc định giờ, phút, giây = 0 nếu ko truyền vào
         * new Date(): Sử dụng múi giờ địa phương
        */
        const returnTime = Date.UTC(year, month-1, day)
        const checkDate = new Date(returnTime)
        if(!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day) || checkDate.getUTCFullYear() !== year || checkDate.getUTCMonth() !== month-1 || checkDate.getUTCDate() !== day){
            console.log('Ngày trả không hợp lệ');
            return false
        }
        const today = new Date()
        if(returnTime >  Date.UTC(today.getFullYear(), today.getMonth(), today.getDate())){
            console.log('Ngày trả không được lớn hơn ngày hiện tại!');
            return false
        }
        const loanFound = loanList.findIf(loan => {return loan.id === loanId})
        if(!loanFound){
            console.log('Phiếu mượn không tồn tại!')
            return false
        }
        if(loanFound.status === 'returned'){
            console.log('Sách mượn đã được trả')
            return true
        }
        const dueParts = loanFound.dueDate.split('-').map(Number)
        const dueTime = Date.UTC(dueParts[0], dueParts[1] - 1, dueParts[2])
        const borrowParts = loanFound.borrowDate.split('-').map(Number)
        const borrowTime = Date.UTC(borrowParts[0], borrowParts[1] - 1, borrowParts[2])
        if(returnTime < borrowTime){
            console.log('Ngày trả không thể trước ngày mượn!')
            return false
        }
        const findBook = books.find(book => {
            return book.id === loanFound.bookId
        })
        const findReader = readers.find(reader => {
            return reader.id === loanFound.readerId
        })
        if(!findBook || !findReader){
            console.log('Không tìm thấy sách hoặc độc giả của phiếu mượn!')
            return false
        }
        const MS_PER_DAY = 1000*60*60*24
        const overDueDays = Math.max(0, (returnTime - dueTime)/MS_PER_DAY)
        const status = 'returned'
        const lateFee = this.lateFee(loanFound, returnDateStr);
        document.getElementById('late-fee').value = lateFee;
        const returnDate = returnDateStr
        const newValue = {returnDate, status}
        const updatedLoan = {...loanFound, ...newValue}
        const index = loans.findIndex(loan => {return loan.id === loanId})
        if(index === -1){
            console.log('Không tìm thấy phiếu mượn trong mảng loans')
            return false
        }
        const oldAvailable = findBook.available
        const checkList = loanList.update(index, updatedLoan)
        if(!checkList){
            console.log('Không thể cập nhật dữ liệu vào loanList');
            return false
        }
        loans[index] = updatedLoan
        findBook.available += loanFound.borrowedQuantity
        const isSuccess = app.saveData()
        if(!isSuccess){
            findBook.available = oldAvailable
            loans[index] = loanFound
            loanList.update(index, loanFound)

            console.log('Cập nhật phiếu mượn thất bại');
            return false
        }
        console.log('Cập nhật phiếu mượn thành công!');
        return true
    },

    getAllLoans(){
        return loans.map(loan => {
            return {...loan}
        })
    },

    overDueDaysList(){
        /**
        Liệt kê các phiếu chưa trả đã quá hạn:
            - Lấy UTC ngày tháng năm tách làm 3 thành phần
            - Khai báo today cũng lấy UTC ngày tháng năm tách làm 3 thành phần
            - Lọc bằng phương thức filter vì nó sẽ trả lại mảng mới với điều kiện thỏa 
        */
       const today = new Date().toLocaleDateString('sv-SE')
        return loans.filter(loan => {
            return loan.status === 'borrowing' && today > loan.dueDate 
        } )
    },

    popularBooksList(){
        const quantityList = []
        for(let book of books){
            let count = 0
            let bookId = book.id
            for(let loan of loans){
                if(loan.bookId === bookId){
                    count++;
                }
            }
            quantityList.push({bookId, count})
        }
        return mergeSort(quantityList, 'count', 'desc')
    },

    mostLoanReader(){
        const sortedLoans = mergeSort(loans, 'readerId', 'asc')
        const quantityList = []
        for(let reader of readers){
            let count = 0
            let readerId = reader.id
            for(let loan of sortedLoans){
                if(loan.readerId === readerId){
                    count++
                }
            }
            quantityList.push({readerId, count})
        }
        return mergeSort(quantityList, 'count', 'desc')
    },

    searchLoanId(loanId){
        if(typeof loanId !== 'string' || loanId.trim() === ''){
            console.log("Chưa truyền mã phiếu mượn cần tìm");
            return null
        }
        loanId = loanId.trim()
        const isFound = loanList.findIf((loan) => {return loan.id === loanId})
        if(isFound){
            console.log('Tìm thành công');
        }else{
            console.log('Tìm thât bại');
        }
        return isFound
    },

    // loanFilter(option){
    //     if(typeof option !== 'string' || option.trim() === ''){
    //         console.log('Dữ liệu nhập vào không hợp lệ!');
    //         return null
    //     }
    //     option = option.trim().toLowerCase()
    //     let result
    //     if(option === 'sách'){
    //         result = this.popularBooksList()
    //     }else{
    //         result = this.mostLoanReader()
    //     }
    //     return result
    // },
    
    start(){
        const isSuccess = this.init();

        if(!isSuccess){
            return false;
        }

        this.handleEvent()
        this.render();
        this.loanRender()
        return true;
    }
}

const addReaderBtn = document.querySelector('.add-reader-btn');
const readerTable = document.querySelector('.management-data--reader tbody');
const modalTitleReader = document.querySelector('.modal--reader .modal__title');
const readerForm = document.querySelector('#reader-form');
const searchReaderInput = document.getElementById('function__reader')
const searchReaderBtn = document.querySelector('.function__item-btn--reader')
let currentReaderAction = 'add';
let currentReaderId = null;
addReaderBtn.addEventListener('click', () => {
    currentReaderAction = 'add';
    currentReaderId = null;

    readerForm.reset();

    document.getElementById('readerid').disabled = false;

    modalTitleReader.textContent = 'Thêm độc giả';

    openModal('reader');
});
const readerManager = {
    init(){
        const newReaderHash = new HashTable(50)

        let ids = new Set()
        for(let reader of readers){
            if(typeof reader.id !== 'string' || reader.id.trim() === '' || !reader.id){
                console.log('Mã đọc giả không hợp lệ');
                return false
            }
            let id = String(reader.id).trim()

            if(ids.has(id)){
                console.log('Mã trùng không thể thêm!');
                return false
            }

            ids.add(id)
            const hashAdded = newReaderHash.put(id, reader)
            if(!hashAdded){
                console.log('Không thể khởi tạo dữ liệu');
                return false
            }
        }
        readerHash = newReaderHash
        return true
    },

    render(readerList = this.getAllReaders()) {
        let i = 0;

        const allReaders = this.getAllReaders();

        const html = readerList.map(reader => {
            return `
                <tr>
                    <td>${++i}</td>
                    <td>${reader.id}</td>
                    <td>${reader.name}</td>
                    <td>${reader.phone}</td>
                    <td>${reader.email}</td>
                    <td>
                        <button
                            class="management-btn management-btn--edit"
                            data-id="${reader.id}">
                            <i class="fa-regular fa-pen-to-square management-btn__icon"></i>
                        </button>

                        <button
                            class="management-btn management-btn--delete"
                            data-id="${reader.id}">
                            <i class="fa-solid fa-trash-can management-btn__icon"></i>
                        </button>
                    </td>
                </tr>
            `;
        });

        readerTable.innerHTML = html.join('');
    },

    handleEvent() {

        readerTable.addEventListener('click', (e) => {

            const editBtn = e.target.closest('.management-btn--edit');

            const deleteBtn = e.target.closest('.management-btn--delete');

            // Sửa độc giả
            if (editBtn) {

                const editId = editBtn.dataset.id;

                const reader = readers.find(reader => reader.id === editId);

                if (reader) {

                    currentReaderAction = 'edit';
                    currentReaderId = editId;

                    document.getElementById('readerid').value = reader.id;
                    document.getElementById('readerid').disabled = true;

                    document.getElementById('readername').value = reader.name;
                    document.getElementById('readerphone').value = reader.phone;
                    document.getElementById('readeremail').value = reader.email;

                    modalTitleReader.textContent = 'Sửa độc giả';

                    openModal('reader');
                }

                return;
            }

            // Xóa độc giả
            if (deleteBtn) {

                const deleteId = deleteBtn.dataset.id;

                if (confirm('Bạn có chắc muốn xóa độc giả này không?')) {

                    if (this.deleteReader(deleteId)) {

                        this.render();

                        alert('Xóa độc giả thành công!');

                    } else {

                        alert('Độc giả đang có phiếu mượn chưa trả, không thể xóa!');
                    }
                }
            }
        });
        // Thêm và cập nhật độc giả
        readerForm.addEventListener('submit', (e) => {

            e.preventDefault();

            const newReader = {
                id: document.getElementById('readerid').value.trim(),

                name: document.getElementById('readername').value.trim(),

                phone: document.getElementById('readerphone').value.trim(),

                email: document.getElementById('readeremail').value.trim()
            };

            let isSuccess = false;

            // Thêm độc giả
            if (currentReaderAction === 'add') {

                isSuccess = this.addReader(newReader);

                if (!isSuccess) {
                    alert('Thêm độc giả thất bại!');
                    return;
                }

                alert('Thêm độc giả thành công!');
            }

            // Sửa độc giả
            else if (currentReaderAction === 'edit') {

                isSuccess = this.updateReader(currentReaderId, newReader);

                if (!isSuccess) {
                    alert('Cập nhật độc giả thất bại!');
                    return;
                }

                alert('Cập nhật độc giả thành công!');
            }

            this.render();

            readerForm.reset();

            document.getElementById('readerid').disabled = false;

            currentReaderAction = 'add';
            currentReaderId = null;

            modalTitleReader.textContent = 'Thêm độc giả';

            closeModal();
        });
        // Tìm kiếm độc giả
        searchReaderBtn.addEventListener('click', (e) => {
            e.preventDefault()

            const keyword = searchReaderInput.value.trim()
            if(keyword !== ''){
                const readerFound = readerManager.searchReader(keyword)

                if(readerFound){
                    readerManager.render([readerFound])
                    return
                }
                const readerPhone = readerManager.searchReaderPhone(keyword)
                if(readerPhone){
                    readerManager.render([readerPhone])
                }else{
                    readerManager.render([])
                }
                return
            }else if(keyword === ''){
                readerManager.render()
            }
        })
    },

    addReader(readerAdded){
        if(!readerAdded || typeof readerAdded !== 'object' || Array.isArray(readerAdded)){
            console.log('Dữ liệu đọc giả không hợp lệ!');
            return false
        }else if(typeof readerAdded.id !== 'string' || readerAdded.id.trim() === ''){
            console.log('Mã đọc giả không hợp lệ!');
            return false
        }
        const id = readerAdded.id.trim()
        if(readerHash.get(id)){
            console.log('Độc giả đã tồn tại')
            return false
        }
        const checkHash = readerHash.put(id, readerAdded)
        if(!checkHash){
            console.log('Không thể khởi tạo dữ liệu');
            return false
        }
        readers.push(readerAdded)
        const isSuccess = app.saveData()
        if(!isSuccess){
            readers.pop()
            readerHash.remove(id)
            console.log('Thêm đọc giả thất bại!');
            return false
        }
        console.log('Thêm đọc giả thành công!')
        return true
    },

    deleteReader(deleteId){
        if(typeof deleteId !== 'string' || !deleteId || deleteId.trim() === ''){
            console.log('Mã xóa không hợp lệ');
            return false
        }
        deleteId = String(deleteId).trim()
        const isFound = loanList.findIf(loan => {return deleteId === loan.readerId && loan.status === 'borrowing'})
        if(isFound){
            console.log('Người dùng đang mượn sách!');
            return false
        }
        const index = readers.findIndex(reader => {return reader.id === deleteId})
        const reader = readers[index]
        if(index === -1){
            console.log('Không tìm thấy đọc giả!');
            return false
        }
        const checkHash = readerHash.remove(deleteId)
        if(!checkHash){
            console.log('Không thể khởi tạo dữ liệu');
            return false
        }
        readers.splice(index, 1)
        const isSuccess = app.saveData()
        if(!isSuccess){
            readers.splice(index, 0, reader)
            readerHash.put(deleteId, reader)
            console.log('Xóa đọc giả thất bại!');
            return false
        }
        console.log('Xóa đọc giả thành công!')
        return true
    },

    updateReader(id, newData){
        if(typeof id !== 'string' || id.trim() === ''){
            console.log('Mã đọc giả không hợp lệ');
            return false
        }
        id = String(id).trim()
        const oldData = readerHash.get(id)
        if(!oldData){
            console.log('Không tìm thấy mã đọc giả');
            return false
        }else if(typeof newData !== 'object' || newData === null|| Array.isArray(newData)){
            console.log('Dữ liệu không hợp lệ!');
            return false
        }else if('id' in newData && newData.id !== id){
            console.log('Không được thay đổi mã đọc giả');
            return false
        }else if(Object.keys(newData).length === 0){
            console.log('Không có dữ liệu để thêm');
            return false
        }
        const updatedReader = {...oldData, ...newData, id}
        const index = readers.findIndex(reader => {return id === reader.id })
        if(index === -1){
            console.log('Không tìm thấy đọc giả');
            return false
        }
        const checkHash = readerHash.update(id, updatedReader)
        if(!checkHash){
            console.log('Không thể chỉnh sửa dữ liệu HAshTable');
            return false
        }
        readers[index] = updatedReader
        const isSuccess = app.saveData()
        if(!isSuccess){
            readers[index] = oldData
            readerHash.update(id, oldData)
            console.log('Cập nhật đọc giả thất bại');
            return false
        }
        console.log('Cập nhật đọc giả thành công');
        return true
    },

    searchReader(id){
        if(typeof id !== 'string'){
            console.log('Chưa truyền id của độc giả cần tìm!');
            return false
        }
        const isFound = readerHash.get(id.trim())
        if(isFound){
            console.log('Tìm thành công')
        }else{
            console.log('Tìm thất bại');
        }
        return isFound
    },

    searchReaderPhone(tel){
        if(typeof tel !== 'string' || tel.trim() === ''){
            console.log('Vui lòng nhập số điện thoại hoặc mã độc giả');
            return false
        }
        tel = tel.trim()
        for(let reader of readers){
            if(tel === reader.phone){
                console.log('Tìm thành công công');
                return reader;
            }
        }
        return false
    },

    getAllReaders(){
        return readers.map(reader => {return {...reader}})
    },

    start(){
        const isSuccess = this.init();

        if (!isSuccess) {
            return false;
        }

        this.render();

        this.handleEvent();

        return true;
    }
}

//Sao lưu dữ liệu
const exportFile = document.querySelector('#export-file')
const app = {
    fetchJSON(url){
        return fetch(url)
            .then(response => {
                if(response.ok) return response.json()
                console.log("Không thể tải dữ liệu: ",url);
                return null
            })
    },

    saveData(){
        const oldBooks = localStorage.getItem('Books')
        const oldReaders = localStorage.getItem('Readers')
        const oldLoans = localStorage.getItem('Loans')
        try{
            localStorage.setItem("Books", JSON.stringify(books))
            localStorage.setItem("Readers", JSON.stringify(readers))
            localStorage.setItem("Loans", JSON.stringify(loans))
            return true
        }catch(err){
            try{
                if(oldBooks === null){
                    localStorage.removeItem('Books')
                }else{
                    localStorage.setItem('Books', oldBooks)
                }

                if(oldReaders === null){
                    localStorage.removeItem('Readers')
                }else{
                    localStorage.setItem('Readers', oldReaders)
                }

                if(oldLoans === null){
                    localStorage.removeItem('Loans')
                }else{
                    localStorage.setItem('Loans', oldLoans)
                }
            }catch(rollbackErr){
                console.log('Không thể khôi phục LocalStorage:',rollbackErr);
            }
            console.log('Không thể lưu dữ liệu:', err);
            return false
        }
    },

    loadData(){
        const saveBooks = localStorage.getItem("Books")
        const saveReaders = localStorage.getItem("Readers")
        const saveLoans = localStorage.getItem("Loans")

        if(saveBooks !== null && saveReaders !== null && saveLoans !== null){
            try{
                const booksData = JSON.parse(saveBooks)
                const readersData = JSON.parse(saveReaders)
                const loansData = JSON.parse(saveLoans)

                if(Array.isArray(booksData) && Array.isArray(readersData) && Array.isArray(loansData)){
                    books = booksData
                    readers = readersData
                    loans = loansData

                    console.log("Đã tải xong dữ liệu từ JSON:");
                    console.log("Books: ", books)
                    console.log("Readers: ", readers)
                    console.log("Loans: ", loans)

                    return Promise.resolve(true)
                }
            }catch(err){
                console.log("LocalStorage không hợp lệ: ",err)
            }
        }
    

        return Promise.all([this.fetchJSON('./data/books.json'), this.fetchJSON('./data/readers.json'), this.fetchJSON('./data/loans.json')])
            .then(([booksData, readersData, loansData]) => {
                
                if(!booksData || !readersData || !loansData || !Array.isArray(booksData.books) || !Array.isArray(readersData.readers) || !Array.isArray(loansData.loans)){
                    console.log("Dữ liệu không hợp lệ!");
                    return false
                }

                books = booksData.books
                readers = readersData.readers
                loans = loansData.loans

                this.saveData()

                return true
            })
            .catch(err => {
                console.log("Dữ liệu không hợp lệ: ",err);
                return false
            })
    },

    handleEvent(){
        if(exportFile){
            exportFile.addEventListener('click', () => {
                this.exportData()
            })
        }
    },

    exportData(){
        const library = {
            books: [],
            loans: [],
            readers: []
        }
        library.books = books
        library.loans = loans
        library.readers = readers
        /** JSON.stringify(value, replacer, space)
         * replacer: Dùng để lọc hoặc biến đổi dữ liệu (ko cần thì để null)
         * space: Số khoảng trắng dùng để thụt lùi mỗi cấp
        */
        const libraryData =JSON.stringify(library, null, 4)
        const blob = new Blob(
            [libraryData],
            {
                type: 'application/json'
            }
        )
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = 'library_backup.json'
        document.body.appendChild(a)
        a.click()
        a.remove()
        setTimeout(() =>{
            URL.revokeObjectURL(url)
        }, 1000)
    },

    importData(){
        const input = document.querySelector('#import-file')
        if (!input) {
            console.warn('Không tìm thấy phần tử #import-file');
            return;
        }
        input.addEventListener('change', handleFileSelection)
        function handleFileSelection(e){
            const file = e.target.files[0]
            if(!file){
                console.log('Vui lòng chọn file!');
                return
            }
            const read = new FileReader()
            read.onload = function(e){
                let libraryData
                try{
                    const jsonText = e.target.result
                    libraryData = JSON.parse(jsonText)

                    if(typeof libraryData !== 'object'
                        || libraryData === null
                        || !Array.isArray(libraryData.books)
                        || !Array.isArray(libraryData.loans)
                        || !Array.isArray(libraryData.readers)
                    ){
                        console.log('Cấu trúc File không hợp lệ!');
                        return
                    }
                }
                catch(err){
                    console.log('Không thể đọc File!');
                    return
                }

                const oldBooks = books
                const oldLoans = loans
                const oldReaders = readers

                books = libraryData.books
                loans = libraryData.loans
                readers = libraryData.readers

                const isBookReady = bookManager.init()
                const isLoanReady = loanManager.init()
                const isReaderReady = readerManager.init()

                if(!isBookReady || !isLoanReady || !isReaderReady){
                    books = oldBooks
                    loans = oldLoans
                    readers = oldReaders

                    bookManager.init()
                    loanManager.init()
                    readerManager.init()

                    console.log('Không thể khởi tạo dữ liệu nhập vào!');
                    return
                }

                if(!app.saveData()){
                    books = oldBooks
                    loans = oldLoans
                    readers = oldReaders

                    bookManager.init()
                    loanManager.init()
                    readerManager.init()

                    console.log("Không thể lưu dữ liệu nhập vào!");
                    return
                }

                bookManager.render();
                readerManager.render();
                loanManager.loanRender();
                loanManager.render();
                console.log('Import dữ liệu thành công!')
            }
            read.onerror = function(){
                console.log('Không thể đọc File!');
            }
            read.readAsText(file)
        }
    },

    start(){
        return this.loadData()
            .then(isLoaded => {
                if(!isLoaded){
                    return Promise.reject("Không thể tải dữ liệu!")
                }
                return Promise.all([bookManager.start(), loanManager.start(), readerManager.start()])
            })
            .then(results => {
                let isSuccess = results.every(result => {return result === true})
                if(!isSuccess){
                    return Promise.reject(isSuccess)
                }
                console.log("Khởi tạo dữ liệu thành công");
                this.handleEvent()
                this.importData()
                return true
            })
            .catch(err => {
                console.log('Khởi tạo thất bại:',err);
                return false
            })   
    }
}

app.start()






