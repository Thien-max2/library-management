import SingleLinkedList from './LinkedList.js'
class HashTable{
    constructor(size){
        this.table = new Array(size)
        this.size = size
        this.count = 0
        this.addLinkedList()
    }

    addLinkedList(){
        for(let i = 0;i < this.size;i++){
            this.table[i] = new SingleLinkedList()
        }
    }

    loadFactor(){
        return this.count / this.size
    }

    resize(){
        const oldData = this.toArray()
        this.size *= 2
        this.table = new Array(this.size)
        this.addLinkedList()

        oldData.forEach(item => {
            let index = this.hash(item.key)
            this.table[index].addLast(item)
        })
    }

    hash(key){
        key = String(key)
        let total = 0
        for(let i = 0;i < key.length; i++){
            total += key.charCodeAt(i)
        }
        return total % this.size
    }

    put(key, value){
        key = String(key)
        let index = this.hash(key)
        let bucket = this.table[index]

        const isExisted = bucket.findIf(item => {return item.key === key})
        if(isExisted) return false

        if(this.loadFactor() + (1/this.size) > 0.75){
            this.resize()
        }

        index = this.hash(key)
        bucket = this.table[index]

        bucket.addLast({key, value})
        this.count++
        return true
    }

    get(key){
        key = String(key)
        let index = this.hash(key)
        let bucket = this.table[index]

        const isFound = bucket.findIf(item => {return item.key === key})
        if(isFound) return isFound.value

        return null
    }

    remove(key){
        key = String(key)
        let index = this.hash(key)
        let bucket = this.table[index]
         
        const isRemoved = bucket.removeIf(item => {return item.key === key})
        if(isRemoved){
            this.count--
            return true
        } 

        return false
    }

    update(key, newValue){
        key = String(key)
        let index = this.hash(key)
        let bucket = this.table[index]

        const isFound = bucket.findIf(item => {return key === item.key})
        if(!isFound) return false 

        isFound.value = newValue
        return true
    }

    toArray(){
        const arr = []
        for(let i = 0;i<this.size;i++){
            this.table[i].each(item => {
                arr.push(item)
            })
        }
        return arr
    }

    printTable(){
        for(let i = 0;i< this.size;i++){
            const line = this.table[i].toArray().map(item => {return `${item.key}: ${item.value}`}).join(' -> ')
            console.log(`[${i}]: ${line}`);
            
        }
    }
    
}



export default HashTable

