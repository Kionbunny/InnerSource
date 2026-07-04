import React, { useState, useEffect } from "react";
// Language icon imports
import {
  FaCode,
  FaPython,
  FaJava,
  FaJs,
  FaPhp,
  FaRust,
  FaHtml5,
  FaCss3Alt,
  FaNodeJs,
  FaSwift,
  FaCuttlefish,
  FaGitAlt,
  FaReact,
  FaAngular,
  FaVuejs,
  FaDocker,
  FaLinux,
  FaApple,
  FaWindows,
  FaAndroid,
} from "react-icons/fa";
import {
  SiTypescript,
  SiGo,
  SiRuby,
  SiCsharp,
  SiCplusplus,
  SiPerl,
  SiScala,
  SiDart,
  SiR,
  SiJupyter,
  SiFirebase,
  SiMongodb,
  SiMysql,
  SiPostgresql,
  SiRedis,
  SiGraphql,
  SiTensorflow,
  SiPytorch,
  SiFlask,
  SiFastapi,
  SiSpring,
  SiDotnet,
  SiSvelte,
  SiNextdotjs,
  SiNuxtdotjs,
  SiElectron,
  SiWebpack,
  SiBabel,
  SiJest,
  SiMocha,
  SiClojure,
  SiElixir,
  SiHaskell,
  SiOcaml,
  SiErlang,
  SiSolidity,
  SiVuedotjs,
} from "react-icons/si";

import { useNavigate } from "react-router-dom";
import reposData from "../../assets/data/repos.json";
import cardStyles from "../Utils/Cards.module.css";
import "./HomeCard.css";
import "../Utils/Facets/Filter.css";
import Filter from "../Utils/Facets/Filter";
import CardDetail from "../ProjectCards/CardDetail";
import Navbar from "../Navbar/Navbar";
import Banner from "../../components/Banner";
import { RiGitForkLine } from "react-icons/ri";
import { MdInfoOutline, MdDashboard } from "react-icons/md";
import { FaRegStar } from "react-icons/fa";
import { FaEye } from "react-icons/fa";
import { motion } from "framer-motion";
import { MdExplore, MdLockOpen } from "react-icons/md";
import { useLocation } from "react-router-dom";
import { toast, Slide, Bounce, Zoom, Flip } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { post } from "@okta/okta-auth-js";
import { margin } from "@mui/system";
import { HistoryIcon } from "@primer/octicons-react";
import { IssueOpenedIcon } from "@primer/octicons-react";
import { EyeIcon } from "@primer/octicons-react";
import { StarIcon } from "@primer/octicons-react";
import { FaFolderOpen } from "react-icons/fa";
import {
  trackProjectCardView,
  trackProjectDetailView,
  trackAccessRequest,
  trackSearch,
} from "../../utils/analytics";
import AccessRequestModal from "../../components/AccessRequestModal";

// Import API_BASE_URL
const API_BASE_URL = process.env.REACT_APP_API_URL;

const Homescreen = () => {
  // Function to get language icon component
  function getLanguageIcon(language) {
    if (!language) return FaCode;
    const languageIconMap = {
      python: FaPython,
      java: FaJava,
      javascript: FaJs,
      typescript: SiTypescript,
      php: FaPhp,
      rust: FaRust,
      html: FaHtml5,
      css: FaCss3Alt,
      nodejs: FaNodeJs,
      swift: FaSwift,
      c: FaCuttlefish,
      cpp: SiCplusplus,
      go: SiGo,
      ruby: SiRuby,
      perl: SiPerl,
      scala: SiScala,
      dart: SiDart,
      r: SiR,
      jupyter: SiJupyter,
      firebase: SiFirebase,
      mongodb: SiMongodb,
      mysql: SiMysql,
      postgresql: SiPostgresql,
      redis: SiRedis,
      graphql: SiGraphql,
      tensorflow: SiTensorflow,
      pytorch: SiPytorch,
      flask: SiFlask,
      fastapi: SiFastapi,
      spring: SiSpring,
      dotnet: SiDotnet,
      svelte: SiSvelte,
      nextjs: SiNextdotjs,
      nuxtjs: SiNuxtdotjs,
      electron: SiElectron,
      webpack: SiWebpack,
      babel: SiBabel,
      jest: SiJest,
      mocha: SiMocha,
      clojure: SiClojure,
      elixir: SiElixir,
      haskell: SiHaskell,
      ocaml: SiOcaml,
      erlang: SiErlang,
      solidity: SiSolidity,
      vue: FaVuejs,
      vuejs: SiVuedotjs,
      react: FaReact,
      angular: FaAngular,
      docker: FaDocker,
      linux: FaLinux,
      apple: FaApple,
      windows: FaWindows,
      android: FaAndroid,
      git: FaGitAlt,
    };
    const langs = language.split(",").map((l) => l.trim().toLowerCase());
    for (const lang of langs) {
      if (languageIconMap[lang]) return languageIconMap[lang];
    }
    return FaCode;
  }
  const location = useLocation();
  const navigate = useNavigate();
  const [repos, setRepos] = useState([]);
  const [selectedSortOption, setSelectedSortOption] = useState(null);
  const [languageFilter, setLanguageFilter] = useState([]);
  const [sortBy, setSortBy] = useState("activity");
  const [selectedRepo, setSelectedRepo] = useState(null);
  const [showFilter, setShowFilter] = useState(true);
  const [showSearchBox, setShowSearchBox] = useState(true);
  const [cardContainerHeight, setCardContainerHeight] = useState("60vh"); // Default height
  const [hitCounts, setHitCounts] = useState({});
  const [bannerInfo, setBannerInfo] = useState({
    text: "Welcome to the InnerSource Project Portal",
    icon: null,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [showLargeCard, setShowLargeCard] = useState(false);
  const [projectCount, setProjectCount] = useState(0);
  const [showProjectCount, setShowProjectCount] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [languageCheckboxes, setLanguageCheckboxes] = useState({
    bash: false,
    javascript: false,
    python: false,
    all: false,
  });
  const [currentPage, setCurrentPage] = useState(1);

  const [reposPerPage, setReposPerPage] = useState(6);
  const [isMobileView, setIsMobileView] = useState(window.innerWidth < 768);
  const effectiveReposPerPage = isMobileView ? repos.length : reposPerPage;
  const [uniqueLanguages, setUniqueLanguages] = useState([]);
  const [mobileSortOption, setMobileSortOption] = useState("activity");
  const [mobileLanguageFilter, setMobileLanguageFilter] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProjectForAccess, setSelectedProjectForAccess] =
    useState(null);
  const [selectedRepoUrl, setSelectedRepoUrl] = useState("");

  useEffect(() => {
    const initialHitCounts = reposData.reduce((acc, repo) => {
      acc[repo._InnerSourceMetadata.title] = 0;
      return acc;
    }, {});
    setHitCounts(initialHitCounts);
  }, []);

  useEffect(() => {
    const fetchAllHitCounts = async () => {
      try {
        const updatedHitCounts = {};
        for (const repo of repos) {
          const repoTitle = repo._InnerSourceMetadata.title;

          // Normalize the repo title
          const normalizedTitle = repoTitle.replace(/\s+/g, "").toLowerCase();

          // Log the normalized title
          console.log(`Normalized title sent to API: ${normalizedTitle}`);

          const response = await fetch(
            `${API_BASE_URL}/api/hit-count/${encodeURIComponent(
              normalizedTitle
            )}`,
            {
              method: "GET",
              headers: { "Content-Type": "application/json" },
            }
          );

          if (!response.ok) {
            console.error(
              `Failed to fetch hit count for ${repoTitle}: ${response.statusText}`
            );
            continue;
          }

          const data = await response.json();
          console.log(`Repo: ${repoTitle}, Hit Count: ${data.Hint_count}`);

          // Add the hit count to the updatedHitCounts object
          updatedHitCounts[repoTitle] = data.hitCount;
        }

        // Update the state with all hit counts at once
        setHitCounts(updatedHitCounts);
      } catch (error) {
        console.error("Error fetching hit counts:", error);
      }
    };

    if (repos.length > 0) {
      fetchAllHitCounts();
    }
  }, [repos]);

  useEffect(() => {
    // Fetch hit counts from the backend
    const fetchHitCounts = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/hit-counts`, {
          method: "GET",
          headers: { "Content-Type": "application/json" },
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch hit counts: ${response.statusText}`);
        }

        const data = await response.json();
        setHitCounts(data); // Update state with the fetched hit counts
      } catch (error) {
        console.error("Error fetching hit counts:", error);
      }
    };

    fetchHitCounts();
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const width = window.innerWidth;

      if (width >= 1260 && width <= 1542) {
        setReposPerPage(6); // For widths between 1260px and 1542px
      } else if (width < 1260) {
        setReposPerPage(repos.length); // For widths less than 1260px
      } else {
        setReposPerPage(8); // For widths larger than 1542px
      }
    };

    handleResize(); // Call on mount to set the initial value
    window.addEventListener("resize", handleResize); // Update on resize

    return () => window.removeEventListener("resize", handleResize); // Clean up listener
  }, [repos.length]);

  useEffect(() => {
    const updateCardContainerHeight = () => {
      const bannerHeight = 120; // Adjust based on the actual height of your banner/navbar
      const calculatedHeight = window.innerHeight - bannerHeight;
      setCardContainerHeight(`${calculatedHeight}px`);
    };

    // Set initial height
    updateCardContainerHeight();

    // Update height on window resize
    window.addEventListener("resize", updateCardContainerHeight);
    return () =>
      window.removeEventListener("resize", updateCardContainerHeight);
  }, []);

  const initialLanguageCheckboxes = uniqueLanguages.reduce((acc, lang) => {
    acc[lang.toLowerCase()] = false;
    return acc;
  }, {});

  useEffect(() => {
    const languages = reposData
      .map((repo) => repo._InnerSourceMetadata.language)
      .filter(Boolean);
    const uniqueLangs = Array.from(new Set(languages));
    setUniqueLanguages(uniqueLangs);
    setRepos(reposData);
  }, []);

  const handleNextPage = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

  const handleFormButtonClick = () => {
    navigate("/form");
  };

  const instructionpage = () => {
    navigate("/Instructions");
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const options = { year: "numeric", month: "long", day: "numeric" };
    return date.toLocaleDateString("en-US", options);
  };

  // const handleAccesRequestClick = async (repoTitle, event) => {
  //   event.stopPropagation();

  //   try {
  //     // Normalize the repo title
  //     const normalizedTitle = repoTitle.replace(/\s+/g, "").toLowerCase();

  //     // Log the normalized title
  //     console.log(`Normalized title sent to API: ${normalizedTitle}`);

  //     // const response = await fetch(
  //     //   `${API_BASE_URL}/api/hit-counts?title=${encodeURIComponent(
  //     //     normalizedTitle
  //     //   )}`,
  //     //   {
  //     //     method: "GET",
  //     //     headers: { "Content-Type": "application/json" },
  //     //   }
  //     // );

  //     // if (!response.ok) {
  //     //   throw new Error(`Failed to fetch hit count: ${response.statusText}`);
  //     // }

  //     // const data = await response.json();
  //     // let currentHitCount = data.hit_count || 0;
  //     // const updatedHitCount = currentHitCount + 1;

  //     // const updateResponse = await fetch(`${API_BASE_URL}/api/increment-hit`, {
  //     //   method: "POST",
  //     //   headers: { "Content-Type": "application/json" },
  //     //   body: JSON.stringify({
  //     //     title: normalizedTitle,
  //     //     hit_count: updatedHitCount,
  //     //   }),
  //     // });

  //     // if (!updateResponse.ok) {
  //     //   throw new Error(
  //     //     `Failed to update hit count: ${updateResponse.statusText}`
  //     //   );
  //     // }

  //     // const updateData = await updateResponse.json();

  //     // setHitCounts((prevCounts) => ({
  //     //   ...prevCounts,
  //     //   [repoTitle]: updateData.hit_count,
  //     // }));

  //     // Send access request
  //     const requestAccessResponse = await post(
  //       `${API_BASE_URL}/api/requestAccess`,
  //       {
  //         method: "POST",
  //         headers: { "Content-Type": "application/json" },
  //         body: JSON.stringify({
  //           email:
  //             localStorage.getItem("email") ||
  //             "deepakkumar.ranjan@hcl-software.com",
  //           projectName: repoTitle,
  //         }),
  //       }
  //     );

  //     if (requestAccessResponse.status === 200) {
  //       console.log("Access request sent successfully");
  //       toast.success("Access request sent successfully!", {
  //         position: "bottom-center",
  //         autoClose: 3000,
  //       });
  //     }
  //   } catch (error) {
  //     console.error("Error in updating hit count:", error);
  //   }

  //   // navigate("/form");
  // };

  const handleAccessRequestClick = async (repoTitle, repoUrl, event) => {
    event.stopPropagation();

    // Open modal and store the project title and repo URL
    setSelectedProjectForAccess(repoTitle);
    setSelectedRepoUrl(repoUrl);
    setIsModalOpen(true);
  };

  const handleModalSubmit = async (formData) => {
    const repoTitle = selectedProjectForAccess;

    toast.loading("Sending access request...⏳", {
      style: {
        fontSize: "18px",
        fontWeight: "700",
        whiteSpace: "nowrap",
        textAlign: "center",
        color: "#ffffff",
        backgroundColor: "black",
        borderRadius: "8px",
        padding: "12px 20px",
        boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
      },
      position: "bottom-center",
      closeOnClick: false,
      draggable: false,
    });

    try {
      // Normalize the repo title
      const normalizedTitle = repoTitle.replace(/\s+/g, "").toLowerCase();

      // Track access request in Google Analytics
      trackAccessRequest(repoTitle);

      // Log the form data for reference
      console.log(
        `Access request for ${normalizedTitle} by ${formData.name} (${formData.git_username})`
      );

      // Send access request with name and git_username
      const requestAccessResponse = await fetch(`/api/requestAccess`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: localStorage.getItem("email"),
          projectName: normalizedTitle,
          name: formData.name,
          git_username: formData.git_username,
        }),
      });

      // Handle response
      toast.dismiss();

      // Close modal
      setIsModalOpen(false);
      setSelectedProjectForAccess(null);

      if (requestAccessResponse.status === 200) {
        toast.success("Access request sent successfully!", {
          style: {
            fontSize: "16px",
            fontWeight: "600",
            textAlign: "center",
            color: "#4BB543",
            backgroundColor: "#333333",
            borderRadius: "8px",
            padding: "12px 20px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            whiteSpace: "nowrap",
            width: "fit-content",
          },
          position: "bottom-left",
          autoClose: 3000,
          transition: Bounce,
        });
      } else if (requestAccessResponse.status === 409) {
        toast.warn(`Access request already exists for this project`, {
          position: "bottom-left",
          style: {
            fontSize: "16px",
            fontWeight: "600",
            textAlign: "center",
            color: "#f0ad4e",
            backgroundColor: "#333333",
            borderRadius: "8px",
            padding: "12px 20px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            whiteSpace: "nowrap",
            width: "fit-content",
          },
          autoClose: 3000,
          transition: Slide,
        });
      } else {
        toast.error(`Failed to send access request. Please try again later.`, {
          style: {
            fontSize: "16px",
            fontWeight: "600",
            textAlign: "center",
            color: "#ff4c4c",
            backgroundColor: "#333333",
            borderRadius: "8px",
            padding: "12px 20px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            whiteSpace: "nowrap",
            width: "fit-content",
          },
          position: "bottom-left",
          autoClose: 3000,
          transition: Slide,
        });
      }
    } catch (error) {
      toast.dismiss();
      setIsModalOpen(false);
      setSelectedProjectForAccess(null);
      toast.error(
        "Network error. Please check your connection and try again.",
        {
          position: "bottom-center",
          autoClose: 3000,
        }
      );
      console.error("Error in sending access request:", error);
    }
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setSelectedProjectForAccess(null);
    setSelectedRepoUrl("");
  };

  const handleLanguageChange = (event) => {
    const selectedLanguage = event.target.value.toLowerCase();
    setLanguageFilter(selectedLanguage ? [selectedLanguage] : []);
  };

  useEffect(() => {
    const handleResize = () => {
      setIsMobileView(window.innerWidth < 768);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const handleSortChange = (selectedOption) => {
    setSortBy(selectedOption);
  };

  const handleCardClick = (repo) => {
    const project_route = repo._InnerSourceMetadata.title.replace(/\s+/g, "");

    // Track project card view in Google Analytics
    trackProjectCardView(repo._InnerSourceMetadata.title);

    navigate(`/projects/${project_route}`, {
      state: { repo }, // 👈 pass full repo data
    });

    // setSelectedRepo(repo);
    // setShowProjectCount(false);
    // setBannerInfo({ text: repo.name, icon: repo.avatar_url });
    // setShowLargeCard(true);
    // setShowFilter(false);
    // setShowFilter(false);
    // setShowSearchBox(false);
  };
  const handleContributeButtonClick = (repoUrl, event) => {
    event.stopPropagation();
    window.open(repoUrl, "_blank");
  };

  useEffect(() => {
    const unlisten = () => {
      // Detect if the current route is NOT a repo page
      const isOnRepoPage = location.pathname !== "/" && selectedRepo;
      if (!isOnRepoPage) {
        handleBackButtonClick();
      }
    };
    // Listen when component unmounts or location changes
    return () => {
      unlisten();
    };
  }, [location]);

  const handleBackButtonClick = () => {
    setSelectedRepo(null);
    setShowProjectCount(true);
    setBannerInfo({
      text: "Welcome to the InnerSource Project Portal",
      icon: null,
    });
    setShowFilter(true);
    setShowLargeCard(false);
    setShowFilter(true);
    setShowSearchBox(true);
  };

  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
  };

  const getImageForLanguage = (language) => {
    if (!language) return null;
    const languages = language.split(",").map((l) => l.trim().toLowerCase());
    for (const lang of languages) {
      try {
        return require(`../../assets/images/${lang}.png`);
      } catch (err) {
        // continue to next language
      }
    }
    return null; // No image found
  };

  const getImageForRepo = (repoName) => {
    try {
      return require(`../../assets/images/${repoName}.jpg`);
    } catch (err) {
      // Return a default image if the specific image isn't found
      return require("../../assets/images/smiley.jpg");
    }
  };

  const filteredRepos = repos.filter((repo) => {
    if (languageFilter.includes("all")) {
      return true;
    } else {
      const repoLanguage = repo._InnerSourceMetadata.language.toLowerCase();
      return (
        (languageFilter.length === 0 ||
          languageFilter.includes(repoLanguage)) &&
        repo._InnerSourceMetadata.title
          .toLowerCase()
          .includes(searchQuery.toLowerCase())
      );
    }
  });

  useEffect(() => {
    setProjectCount(filteredRepos.length);
  }, [filteredRepos]);

  useEffect(() => {
    setRepos(reposData);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      const cardContainer = document.querySelector(".cardContainer");
      if (cardContainer) {
        const containerHeight = window.innerHeight - 120;
        cardContainer.style.height = `${containerHeight}px`;
      }
    };

    window.addEventListener("resize", handleResize);
    handleResize(); // Initial resize

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const sortedRepos = filteredRepos.sort((a, b) => {
    if (sortBy === "activity") {
      return new Date(b.updated_at) - new Date(a.updated_at);
    } else if (sortBy === "title") {
      return a._InnerSourceMetadata.title.localeCompare(
        b._InnerSourceMetadata.title
      );
    } else if (sortBy === "star_count") {
      return b.star_count - a.star_count;
    } else if (sortBy === "open_issues_count") {
      return b.open_issues_count - a.open_issues_count;
    } else if (sortBy === "commit_count") {
      return b.commit_count - a.commit_count;
    }

    return 0;
  });

  const indexOfLastRepo = currentPage * reposPerPage;
  const indexOfFirstRepo = indexOfLastRepo - reposPerPage;
  // Calculate the current repositories to display
  const currentRepos = isMobileView
    ? repos
    : sortedRepos.slice(indexOfFirstRepo, indexOfLastRepo);
  const totalPages = Math.ceil(sortedRepos.length / reposPerPage);

  const handleLoadMore = () => {
    if (isMobileView) {
      // For mobile view, increase items per page directly instead of navigating pages.
      setCurrentPage((prevPage) => prevPage + 1);
    } else {
      setCurrentPage((prevPage) => prevPage + 1);
    }
  };
  const handleMobileSortChange = (event) => {
    const selectedOption = event.target.value;
    setMobileSortOption(selectedOption);
    setSortBy(selectedOption); // Integrate with existing sorting logic
  };

  const handleMobileLanguageChange = (event) => {
    const selectedLanguage = event.target.value.toLowerCase(); // Ensure language is lower case
    setMobileLanguageFilter(selectedLanguage);
    if (selectedLanguage === "") {
      setLanguageFilter([]); // All languages
    } else {
      setLanguageFilter([selectedLanguage]); // Single selected language
    }
  };

  // Check if user is admin (email is innersource.portal@hcl-software.com)
  useEffect(() => {
    // Check if the user is an admin via API instead of hardcoding the email
    const checkAdminStatus = async () => {
      try {
        // Get user email from localStorage (should be set during login)
        const userEmail = localStorage.getItem("userEmail");

        console.log("Checking admin status for email:", userEmail); // Add this debug log

        if (!userEmail) {
          setIsAdmin(false);
          return;
        }

        const response = await fetch(`${API_BASE_URL}/api/check-admin`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email: userEmail }),
        });

        if (!response.ok) {
          throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();
        console.log("Admin check response:", data); // Add this debug log
        setIsAdmin(data.isAdmin);
      } catch (error) {
        console.error("Error checking admin status:", error);
        setIsAdmin(false);
      }
    };

    checkAdminStatus();
  }, []);

  const handleDashboardClick = () => {
    navigate("/projects-dashboard");
  };

  return (
    <div className={cardStyles.bg}>
      <Navbar
        onChange={handleSearch}
        onclick={handleFormButtonClick}
        projects={repos}
        showSearchBox={showSearchBox}
      />
      <Banner />

      {/* Projects Header with Filters and Count - Sits directly below banner */}
      {showProjectCount && !selectedRepo && (
        <div className="projects-header-container">
          <div className="project-count-badge">
            <FaFolderOpen className="project-count-icon" />
            <div className="project-count-text">
              <span className="project-count-label">Available Projects</span>
              <span className="project-count-number">{projectCount}</span>
            </div>
          </div>
          {!isMobileView && !selectedRepo && showFilter && (
            <div className={`filter-container ${showFilter ? "" : "hidden"}`}>
              <Filter
                onLanguageChange={handleLanguageChange}
                onSortChange={(selectedOption) =>
                  handleSortChange(selectedOption)
                }
                languages={uniqueLanguages}
              />
            </div>
          )}
        </div>
      )}

      {/* Mobile dropdowns for mobile view */}
      {isMobileView && !selectedRepo && (
        <div className="mobile-dropdowns">
          <select
            value={mobileSortOption}
            onChange={handleMobileSortChange}
            className="mobile-sort-dropdown"
          >
            <option value="activity">Activity</option>
            <option value="title">Name</option>
            <option value="star_count">Star Count</option>
            <option value="open_issues_count">Open Issues</option>
            <option value="forks_count">Forks Count</option>
          </select>
          <select
            value={mobileLanguageFilter}
            onChange={handleMobileLanguageChange}
            className="mobile-language-dropdown"
          >
            <option value="">All Languages</option>
            {uniqueLanguages.map((language) => (
              <option
                key={language.toLowerCase()}
                value={language.toLowerCase()}
              >
                {language}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Main content area */}
      <div style={{ display: "flex", height: "100%", width: "100%" }}>
        <div
          style={{
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
          }}
        >
          <div style={{ height: "120%" }}>
            {selectedRepo ? (
              <CardDetail
                selectedRepo={selectedRepo}
                projectCount={projectCount}
                getImageForLanguage={getImageForLanguage}
                onBackButtonClick={handleBackButtonClick}
              />
            ) : (
              <React.Fragment>
                <div className="cardContainerWrapper">
                  <div
                    className="cardContainer"
                    style={{ height: cardContainerHeight }}
                  >
                    {currentRepos.map((repo) => (
                      <motion.div
                        className="card"
                        key={repo.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.6 }}
                        whileHover={{ scale: 1.03 }}
                      >
                        <div
                          className="cardContent"
                          onClick={() => handleCardClick(repo)}
                        >
                          <div className="nameandlogo">
                            <div
                              className="tooltipContainer"
                              onMouseEnter={(event) =>
                                (event.currentTarget.querySelector(
                                  ".tooltip2"
                                ).style.opacity = "1")
                              }
                              onMouseLeave={(event) =>
                                (event.currentTarget.querySelector(
                                  ".tooltip2"
                                ).style.opacity = "0")
                              }
                            >
                              <img
                                src={getImageForRepo(repo.name)}
                                alt={`${repo.name} logo`}
                                className="repoImage"
                              />
                              <span className="tooltip2">Logo</span>
                            </div>
                            <div className="tooltipContainer repoNameContainer">
                              <div
                                className="repoName"
                                title={`Name of the Project: ${repo._InnerSourceMetadata.title}`}
                              >
                                {repo._InnerSourceMetadata.title}
                                <div className="updatedat">
                                  {" "}
                                  Last update at {formatDate(repo.updated_at)}
                                </div>
                              </div>
                            </div>
                            <div className="imageContainer tooltipContainer">
                              {repo._InnerSourceMetadata.language && (
                                <>
                                  {/* Modified: Use FaCode as default if image not found */}
                                  {(() => {
                                    const LangIcon = getLanguageIcon(
                                      repo._InnerSourceMetadata.language
                                    );
                                    return (
                                      <LangIcon
                                        className="languageLogo"
                                        style={{ color: "teal" }}
                                        title={`${
                                          repo._InnerSourceMetadata.language ||
                                          "Unknown"
                                        } language icon`}
                                      />
                                    );
                                  })()}
                                  <span className="tooltip4">
                                    Language:{" "}
                                    {repo._InnerSourceMetadata.language}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>

                          <div
                            className="description"
                            title={`Description of the Project: ${repo._InnerSourceMetadata.motivation}`}
                          >
                            {repo._InnerSourceMetadata.motivation &&
                            repo._InnerSourceMetadata.motivation.length > 0
                              ? `${repo._InnerSourceMetadata.motivation.substring(
                                  0,
                                  120
                                )}...`
                              : repo._InnerSourceMetadata.motivation}
                          </div>

                          <div className="countsandLang">
                            <div className="statsContainer">
                              <div className="statItem tooltipContainer">
                                <HistoryIcon size={16} />
                                <div>
                                  {repo.commit_count
                                    .toString()
                                    .replace(/\s/g, "")}
                                </div>
                                <span className="tooltip3">
                                  Commits: {repo.commit_count}
                                </span>
                              </div>
                              <div className="statItem tooltipContainer">
                                <StarIcon size={16} />
                                <div>{repo.stargazers_count}</div>
                                <span className="tooltip3">
                                  Star: {repo.stargazers_count}
                                </span>
                              </div>
                              <div className="statItem tooltipContainer">
                                <IssueOpenedIcon size={16} />
                                <div>{repo.open_issues_count}</div>
                                <span className="tooltip3">
                                  Open Issues: {repo.open_issues_count}
                                </span>
                              </div>

                              <div className="statItem tooltipContainer">
                                <EyeIcon size={16} />
                                {
                                  /* <MdAdsClick size={20} /> */
                                  // And update your `getImageForLanguage` function as follows:
                                }
                                {/* <div>{repo.forks_count}</div> */}
                                <div>{repo.Hit_count}</div>
                                <span className="tooltip3">
                                  Subscribers: {repo.Hit_count}{" "}
                                </span>
                              </div>

                              {/* <div className="statItem tooltipContainer" > */}
                              {/* <MdAdsClick size={20} /> */}
                              {/* <div>{repo.forks_count}</div> */}
                              {/* <div>{hitCounts[repo._InnerSourceMetadata.title] || 0}</div> */}
                              {/* <span className="tooltip3">Hit Count: {hitCounts[repo._InnerSourceMetadata.title] || 0}</span> */}
                              {/* </div> */}
                            </div>
                          </div>

                          <span className="divider"></span>

                          <a
                            href={repo.http_url_to_repo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="viewLink"
                          >
                            <div className="buttonContainer">
                              <div
                                className="actionButton exploreButton"
                                onClick={() => handleCardClick(repo)}
                              >
                                <MdExplore size={20} />
                                <span>Explore</span>
                              </div>

                              <div
                                className="actionButton requestAccessButton"
                                style={{ marginLeft: "15px" }}
                                onClick={(event) =>
                                  handleAccessRequestClick(
                                    repo._InnerSourceMetadata.title,
                                    repo.html_url,
                                    event
                                  )
                                }
                              >
                                <motion.div
                                  whileTap={{ scale: 0.9, rotate: -5 }}
                                  whileHover={{ scale: 1.05 }}
                                  transition={{
                                    type: "spring",
                                    stiffness: 300,
                                  }}
                                  style={{
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "5px",
                                  }} // 👈 forces vertical alignment
                                >
                                  <MdLockOpen
                                    size={22}
                                    style={{ verticalAlign: "middle" }}
                                  />
                                  <span>Request Access</span>
                                </motion.div>
                              </div>
                            </div>
                          </a>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
                {!isMobileView && (
                  <div className="pagination">
                    <button
                      onClick={handlePrevPage}
                      disabled={currentPage === 1}
                    >
                      Previous
                    </button>
                    <span>
                      Page {currentPage} of {totalPages}
                    </span>
                    <button
                      onClick={handleNextPage}
                      disabled={currentPage === totalPages}
                    >
                      Next
                    </button>
                  </div>
                )}
              </React.Fragment>
            )}
          </div>
        </div>
      </div>

      {/* Access Request Modal */}
      <AccessRequestModal
        isOpen={isModalOpen}
        onClose={handleModalClose}
        onSubmit={handleModalSubmit}
        projectName={selectedProjectForAccess || ""}
        repoUrl={selectedRepoUrl}
      />
    </div>
  );
};

export default Homescreen;
