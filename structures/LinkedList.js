class ListNode{
    constructor(data, next = null){
        this.data = data
        this.next = next
    }
}

class SingleLinkedList{
    constructor(){
        this.head = null
        this.size = 0
    }

    //Thêm đầu: addFirst()
    addFirst(data){
        this.head = new ListNode(data, this.head)
        this.size++
        return true
    }

    //Thêm cuối: addLast()
    addLast(data){
        const node = new ListNode(data)
        let current = this.head
        if(!this.head){
            this.head = node
        }else{
            while(current.next){
                current = current.next
            }
            current.next = node
        }
        this.size++
        return true
    }

    // Thêm vào vị trí bất kì: addAtIndex()
    addAtIndex(index, data){
        if(!Number.isInteger(index) || index < 0 || index > this.size) return false
        let count = 0
        if(index === 0){
            this.addFirst(data)
            return true
        }else{
            let current = this.head
            let prev 
            const node = new ListNode(data)
            while(count < index){
                prev = current
                count++
                current = current.next
            }
            node.next = current
            prev.next = node
            this.size++
            return true
        }
    }

    //Lấy tại vị trí bất kì: getAtIndex()
    getAtIndex(index){
        if(!Number.isInteger(index) || index < 0 || index >= this.size) return null

        let current = this.head
        let count = 0
        if(index === 0){
            return current.data
        }else{
            while(count < index){
                count++
                current = current.next
            }
            return current.data
        }
    }

    //Xóa tại vị trí bất kì: removeAtIndex()
    removeAtIndex(index){
        if(!Number.isInteger(index) || index < 0 || index >= this.size) return false

        let current = this.head
        let prev 
        let count = 0 
        if(index === 0){
            this.head = current.next
            this.size--
            return true
        }else{
            while(count < index){
                prev = current
                count++
                current = current.next
            }
            prev.next = current.next
            this.size--
            return true
        }
    }

    //Cập nhật thông tin: update()
    update(index, newData){
        if(!Number.isInteger(index) || index < 0 || index >= this.size){
            return false
        }
        let current = this.head
        let count = 0
        while(count < index){
            count++
            current = current.next
        }
        current.data = newData
        return true
    }

    //Xóa có điều kiện: removeIf()
    removeIf(func){
        let isRemoved = false
        
        // xử lý khi các phần tử đầu đều thỏa đk
        while(this.head && func(this.head.data)){
            this.head = this.head.next
            this.size--
            isRemoved = true
        }
        
        let prev = null
        let current = this.head
        while(current){
            if(func(current.data)){
                prev.next = current.next
                this.size--
                isRemoved = true
                current = current.next
            }else{
                prev = current
                current = current.next
            }
        }
        return isRemoved
    }

    //Tìm kiếm có điều kiện: findIf()
    findIf(func){
        let current = this.head
        while(current){
            if(func(current.data)){
                return current.data
            }
            current = current.next
        }
        return null
    }

    // Biến node thành mảng: toArray()
    toArray(){
        const arr = []
        let current = this.head
        while(current){
            arr.push(current.data)
            current = current.next
        }
        return arr
    }

    //each
    each(func){
        let current = this.head
        while(current){
            func(current.data)
            current = current.next
        }
    }

    //printListData
    printListData(){
        let current = this.head
        while(current){
            console.log(current.data);
            current = current.next
        }
    }
}

export default SingleLinkedList


