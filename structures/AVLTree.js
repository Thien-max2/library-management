class AVLNode{
    constructor(key, value, left = null, right = null){
        this.key = key
        this.value = value
        this.right = right
        this.left = left
        this.height = 1
    }
}

class AVLTree{
    constructor(){
        this.root = null
    }

    height(node){
        return node === null ? 0 : node.height
    }

    updateHeight(node){
        node.height = 1 + Math.max(this.height(node.left), this.height(node.right))
    }

    balanceFactor(node){
        return node === null ? 0 : this.height(node.left) - this.height(node.right)
    }

    rotateRight(node){
        const x = node.left
        const y = x.right
        x.right = node
        node.left = y
        this.updateHeight(node)
        this.updateHeight(x)
        return x
    }

    rotateLeft(node){
        const x = node.right
        const y = x.left
        x.left = node
        node.right = y
        this.updateHeight(node)
        this.updateHeight(x)
        return x
    }

    // Ngày mai viết lại xem còn nhớ ko
    rebalance(node){
        this.updateHeight(node)
        const bf = this.balanceFactor(node)
        if(bf < -1){
            if(this.balanceFactor(node.right) > 0){
                node.right = this.rotateRight(node.right)
            }
            return this.rotateLeft(node)
        }else if(bf > 1){
            if(this.balanceFactor(node.left) < 0){
                node.left = this.rotateLeft(node.left)
            }
            return this.rotateRight(node)
        }
        return node
    }

    //thêm
    insertNode(node, key, value){
        if(node === null) return new AVLNode(key, value)

        if(key < node.key){
            node.left = this.insertNode(node.left, key, value)
        }else{
            node.right = this.insertNode(node.right, key, value)
        }
        return this.rebalance(node)
    }

    insert(key, value){
        if(this.search(key) !== null) return false
        this.root = this.insertNode(this.root, key, value)
        return true
    }

    //tìm
    search(key){
        let current = this.root
        while(current !== null){
            if(key === current.key){
                return current.value
            }
            current = (key < current.key) ? current.left : current.right
        }
        return null
    }

    //xóa
    minNode(node){
        while(node.left !== null){
            node = node.left 
        }
        return node
    }

    removeNode(node, key){
        if(node === null) return null

        if(key < node.key){
            node.left = this.removeNode(node.left, key)
        }else if(key > node.key){
            node.right = this.removeNode(node.right, key)
        }else{
            if(node.right === null) return node.left
            if(node.left === null) return node.right

            const x = this.minNode(node.right)
            node.key = x.key
            node.value = x.value
            node.right = this.removeNode(node.right, x.key)
        }
        return this.rebalance(node)
    }

    remove(key){
        if(this.search(key) === null) return false
        this.root = this.removeNode(this.root, key)
        return true
    }

    updateNode(node, key, newValue){
        if(node === null) return null
        if(key === node.key){
            node.value = newValue
            return true
        }
        if(key < node.key){
            return this.updateNode(node.left, key, newValue)
        }
        return this.updateNode(node.right, key, newValue)
    }

    update(key, newValue){
        return this.updateNode(this.root, key, newValue)
    }

    //chuyển thành Mảng
    toArray(){
        const arr = []
        const item = function(node){
            if(node === null) return
            item(node.left)
            arr.push(node.value)
            item(node.right)
        }
        item(this.root)
        return arr
    }
}

export default AVLTree
