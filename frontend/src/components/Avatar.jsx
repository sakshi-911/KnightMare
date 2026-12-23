const Avatar = ({ user, className = "size-8" }) => (
  <img src={user.profilePicture} alt="" className={`${className} shrink-0 rounded-full object-cover bg-raised`} />
);

export default Avatar;
