import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required: true,
    },
    email:{
        type:String,
        required: true ,
        unique:true
    },
    password:{
        type:String,
        default: null,
        // Never returned by queries unless explicitly requested with .select("+password")
        select: false
    },
    ProfileImage:{
        type:String,
        default:""
    },
    CoverImage:{
        type:String,
        default:""
    },
    phone:{
        type:String,
        default:""
    },
   theme: {         
      type: String,
      enum: ["light", "dark"],
      default: "dark",
    },

    notes:{
        type:[mongoose.Schema.Types.ObjectId],
        ref:"Notes",
        default:[]
    },

    portfolio:{
        type: mongoose.Schema.Types.Mixed,
        default: () => ({
          cardTheme: "royal-plum",
          photoFrame: "royal-aurora",
          headline: "Java Developer",
          roles: ["Java Developer", "Spring Boot Engineer", "Full-Stack Developer"],
          department: "Computer Science & Engineering",
          year: "Final Year",
          campusLocation: "India",
          bio: "Passionate Java Developer focused on building scalable backend services, clean REST APIs, and modern full-stack web applications.",
          summary:
            "Detail-oriented Java Developer with strong foundations in Core Java, Spring Boot, Data Structures & Algorithms, REST APIs, SQL/NoSQL databases, and full-stack development. Continuously upskilling with verified industry certifications and hands-on engineering projects.",
          github: "",
          linkedin: "",
          website: "",
          targetCertCount: 39,
          skills: [],
          experience: [],
          education: [],
          certifications: [],
        }),
    },


},{timestamps:true})

const UserModel = mongoose.model("User",userSchema);
export default UserModel