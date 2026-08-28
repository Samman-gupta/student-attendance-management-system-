const API_URL = "http://localhost:8080/api/students";

let students = [];


// ==========================================
// LOAD STUDENTS
// ==========================================

async function loadStudents() {

    try {

        document.getElementById("loadingMessage")
            .classList.remove("d-none");

        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to load students");
        }

        students = await response.json();

        displayStudents(students);

        updateDashboard();

    } catch (error) {

        console.error(error);

        alert("Unable to connect to Spring Boot backend.");

    } finally {

        document.getElementById("loadingMessage")
            .classList.add("d-none");

    }
}


// ==========================================
// DISPLAY STUDENTS
// ==========================================

function displayStudents(data) {

    const tableBody =
        document.getElementById("studentTableBody");

    tableBody.innerHTML = "";


    if (data.length === 0) {

        document.getElementById("noDataMessage")
            .classList.remove("d-none");

        return;

    }


    document.getElementById("noDataMessage")
        .classList.add("d-none");


    data.forEach(student => {

        const row = document.createElement("tr");


        row.innerHTML = `

            <td>
                ${student.id}
            </td>

            <td>
                <strong>
                    ${student.name || "-"}
                </strong>
            </td>

            <td>
                ${student.email || "-"}
            </td>

            <td>
                ${student.phone || "-"}
            </td>

            <td>
                ${student.course || "-"}
            </td>

            <td>
                ${student.department || "-"}
            </td>

            <td>
                ${student.year || "-"}
            </td>

            <td>

                <button
                    class="btn btn-sm btn-warning me-1"
                    onclick="editStudent(${student.id})">

                    <i class="bi bi-pencil"></i>

                </button>


                <button
                    class="btn btn-sm btn-danger"
                    onclick="deleteStudent(${student.id})">

                    <i class="bi bi-trash"></i>

                </button>

            </td>

        `;


        tableBody.appendChild(row);

    });

}


// ==========================================
// DASHBOARD
// ==========================================

function updateDashboard() {

    document.getElementById("totalStudents")
        .textContent = students.length;


    const departments =
        new Set(
            students
                .map(student => student.department)
                .filter(department => department)
        );


    document.getElementById("totalDepartments")
        .textContent = departments.size;


    const finalYear =
        students.filter(
            student => Number(student.year) === 4
        );


    document.getElementById("finalYearStudents")
        .textContent = finalYear.length;

}


// ==========================================
// OPEN ADD MODAL
// ==========================================

function openAddModal() {

    document.getElementById("modalTitle")
        .textContent = "Add Student";


    document.getElementById("studentForm")
        .reset();


    document.getElementById("studentId")
        .value = "";

}


// ==========================================
// SAVE STUDENT
// ==========================================

async function saveStudent() {

    const id =
        document.getElementById("studentId").value;


    const student = {

        name:
            document.getElementById("name").value,

        email:
            document.getElementById("email").value,

        phone:
            document.getElementById("phone").value,

        address:
            document.getElementById("address").value,

        course:
            document.getElementById("course").value,

        department:
            document.getElementById("department").value,

        year:
            document.getElementById("year").value
                ? Number(document.getElementById("year").value)
                : null

    };


    try {

        let response;


        // UPDATE

        if (id) {

            response = await fetch(
                `${API_URL}/${id}`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(student)
                }
            );

        }

        // CREATE

        else {

            response = await fetch(
                API_URL,
                {
                    method: "POST",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify(student)
                }
            );

        }


        if (!response.ok) {

            throw new Error(
                "Failed to save student"
            );

        }


        alert(
            id
                ? "Student updated successfully!"
                : "Student added successfully!"
        );


        // Close modal

        const modalElement =
            document.getElementById("studentModal");

        const modal =
            bootstrap.Modal.getInstance(modalElement);

        modal.hide();


        // Reload students

        loadStudents();


    } catch (error) {

        console.error(error);

        alert(
            "Something went wrong while saving the student."
        );

    }

}


// ==========================================
// EDIT STUDENT
// ==========================================

function editStudent(id) {

    const student =
        students.find(
            student => student.id === id
        );


    if (!student) {
        return;
    }


    document.getElementById("modalTitle")
        .textContent = "Edit Student";


    document.getElementById("studentId")
        .value = student.id;


    document.getElementById("name")
        .value = student.name || "";


    document.getElementById("email")
        .value = student.email || "";


    document.getElementById("phone")
        .value = student.phone || "";


    document.getElementById("address")
        .value = student.address || "";


    document.getElementById("course")
        .value = student.course || "";


    document.getElementById("department")
        .value = student.department || "";


    document.getElementById("year")
        .value = student.year || "";


    const modalElement =
        document.getElementById("studentModal");


    const modal =
        new bootstrap.Modal(modalElement);


    modal.show();

}


// ==========================================
// DELETE STUDENT
// ==========================================

async function deleteStudent(id) {

    const confirmDelete =
        confirm(
            "Are you sure you want to delete this student?"
        );


    if (!confirmDelete) {
        return;
    }


    try {

        const response =
            await fetch(
                `${API_URL}/${id}`,
                {
                    method: "DELETE"
                }
            );


        if (!response.ok) {

            throw new Error(
                "Failed to delete student"
            );

        }


        alert(
            "Student deleted successfully!"
        );


        loadStudents();


    } catch (error) {

        console.error(error);

        alert(
            "Unable to delete student."
        );

    }

}


// ==========================================
// SEARCH STUDENTS
// ==========================================

function searchStudents() {

    const search =
        document.getElementById("searchInput")
            .value
            .toLowerCase();


    const filteredStudents =
        students.filter(student =>

            (student.name || "")
                .toLowerCase()
                .includes(search)

            ||

            (student.email || "")
                .toLowerCase()
                .includes(search)

            ||

            (student.department || "")
                .toLowerCase()
                .includes(search)

        );


    displayStudents(filteredStudents);

}


// ==========================================
// INITIAL LOAD
// ==========================================

document.addEventListener(
    "DOMContentLoaded",
    loadStudents
);