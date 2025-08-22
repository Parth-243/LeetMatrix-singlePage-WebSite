document.addEventListener("DOMContentLoaded", function () {
  const searchButton = document.getElementById("search-btn");
  const usernameInput = document.getElementById("user-input");
  const startContainer = document.querySelector(".starts-container");
  const easyProgressCircle = document.querySelector(".easy-progress");
  const mediumProgressCircle = document.querySelector(".medium-progress");
  const hardProgressCircle = document.querySelector(".hard-progress");
  const easyLabel = document.getElementById("easy-label");
  const mediumLabel = document.getElementById("medium-label");
  const hardLabel = document.getElementById("hard-label");
  const cardStatsContainer = document.querySelector(".starts-cards");

  // validation for
  function validateUsername(username) {
    const regex = /^[a-zA-Z0-9_.-]+$/; // Regex to allow alphanumeric characters, underscores, dots, and hyphens
    const isMatching = regex.test(username);
    if (!isMatching) {
      alert("Invalid Username");
    }
    return isMatching;
  }

  async function fetchLeetCodeData(username) {
    // const proxyUrl = `https://api.allorigins.win/raw?url=`;
    const proxyUrl = `https://cors-anywhere.herokuapp.com/`;
    const targetUrl = `https://leetcode.com/graphql/`;

    usernameInput.disabled = true;
    searchButton.disabled = true;

    const myheaders = new Headers();
    myheaders.append("Content-Type", "application/json");

    const graphql = JSON.stringify({
      query: `
        query userSessionProgress($username: String!) {
          allQuestionsCount {
            difficulty
            count
          }
          matchedUser(username: $username) {
            submitStats {
              acSubmissionNum {
                difficulty
                count
                submissions
              }
              totalSubmissionNum {
                difficulty
                count
                submissions
              }
            }
          }
        }
      `,
      variables: {
        username: `${username}`,
      },
    });

    const requestOptions = {
      method: "POST",
      headers: myheaders,
      body: graphql,
      redirect: "follow",
    };

    let tempYUsername = usernameInput.value;
    let tempPlaceholder = usernameInput.placeholder;

    try {
      usernameInput.value = "";
      usernameInput.placeholder = "Fetching Data...";
      searchButton.disabled = true;
      searchButton.style.cursor = "not-allowed";
      const response = await fetch(proxyUrl + targetUrl, requestOptions);

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }

      const data = await response.json();
      usernameInput.value = tempYUsername;
      usernameInput.placeholder = tempPlaceholder;
      displayUserData(data);
      startContainer.style.display = "flex";
    } catch (error) {
      console.error("Error fetching data:", error);
      startContainer.style.display = "none";
      alert("Error fetching data. Please try again later.");
      usernameInput.placeholder = tempPlaceholder;
      searchButton.disabled = false;
      searchButton.style.cursor = "pointer";
    } finally {
      usernameInput.disabled = false;
      searchButton.disabled = false;
    }
  }

  function updateProgress(solved, total, label, circle) {
    const progressDegree = (solved / total) * 100;
    circle.style.setProperty("--progress-degree", `${progressDegree}%`);
    label.innerHTML = `${solved} / ${total} `;
  }
  // function to display the data in the UI
  function displayUserData(parsedData) {
    //fetch from allQuestionsCount
    const totalQues = parsedData.data.allQuestionsCount[0].count;
    const totalEasyQues = parsedData.data.allQuestionsCount[1].count;
    const totalMediumQues = parsedData.data.allQuestionsCount[2].count;
    const totalHardQues = parsedData.data.allQuestionsCount[3].count;

    // fetch User Solved all types of Questions
    const solvedTotalQues =
      parsedData.data.matchedUser.submitStats.acSubmissionNum[0].count;
    const solvedEasyQues =
      parsedData.data.matchedUser.submitStats.acSubmissionNum[1].count;
    const solvedMediumQues =
      parsedData.data.matchedUser.submitStats.acSubmissionNum[2].count;
    const solvedHardQues =
      parsedData.data.matchedUser.submitStats.acSubmissionNum[3].count;

    updateProgress(
      solvedEasyQues,
      totalEasyQues,
      easyLabel,
      easyProgressCircle
    );
    updateProgress(
      solvedMediumQues,
      totalMediumQues,
      mediumLabel,
      mediumProgressCircle
    );
    updateProgress(
      solvedHardQues,
      totalHardQues,
      hardLabel,
      hardProgressCircle
    );

    // Fetch data for card
    const cardData = [
      {
        label: "Overall Submissions",
        value:
          parsedData.data.matchedUser.submitStats.totalSubmissionNum[0]
            .submissions,
      },
      {
        label: "Overall Easy Submissions",
        value:
          parsedData.data.matchedUser.submitStats.totalSubmissionNum[1]
            .submissions,
      },
      {
        label: "Overall Medium Submissions",
        value:
          parsedData.data.matchedUser.submitStats.totalSubmissionNum[2]
            .submissions,
      },
      {
        label: "Overall Hard Submissions",
        value:
          parsedData.data.matchedUser.submitStats.totalSubmissionNum[3]
            .submissions,
      },
    ];
    console.log(cardData);

    cardStatsContainer.innerHTML = cardData
      .map((data) => {
        return `<div class="card">
                  <h2>${data.label}</h2>
                  <input type="range" class="card-input" value="${data.value}" readonly/>
                  <p>${data.value}</p>
              </div>`;
      })
      .join("");
  }

  // take the username for the user
  searchButton.addEventListener("click", function () {
    const username = usernameInput.value.trim();
    console.log(username);
    if (validateUsername(username)) {
      //  post the data in APi
      fetchLeetCodeData(username);
    }
  });
});
