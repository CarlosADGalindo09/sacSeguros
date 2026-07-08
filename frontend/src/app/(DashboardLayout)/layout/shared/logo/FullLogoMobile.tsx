"use client";
import React from "react";
import Image from "next/image";
import Logo from "/public/images/logos/logoSacInternoBlanco.png";
import Logowhite from "/public/images/logos/logoSacInternoBlanco.png";
import Link from "next/link";
const FullLogoMobile = () => {
  return (
    <Link href={"/"}>
      {/* Dark Logo   */}
      <Image src={Logo} alt="logo" className="block dark:hidden rtl:scale-x-[-1]" />
      {/* Light Logo  */}
      <Image src={Logowhite} alt="logo" className="hidden dark:block rtl:scale-x-[-1]" />
    </Link>
  );
};

export default FullLogoMobile;
