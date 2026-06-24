window.currentUser =
    JSON.parse(localStorage.getItem("currentUser"));

if(!currentUser){
    window.location.href = "../login.html";
}

if(currentUser.role !== "worker"){
    alert("Access Denied");
    window.location.href = "../login.html";
}