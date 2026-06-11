const array = Array.from('Bashir');
console.log(array);

const bas = Array.from([1,2,3,4] , (x) => x*3);
console.log(bas);


function* generator(){
    let n=2;
    while (true) {
        yield n++;
        
    }
}

const gen = generator();
const numbers = Array.from({length: 40}, () => gen.next().value);
console.log(numbers);
