import React from 'react';
import blog from '../../images/blog_able.jpeg';
import blog1 from '../../images/blog_able1.jpeg';
import blog2 from '../../images/blog_able2.jpeg';
import blog3 from '../../images/blog_able3.webp.webp';
import blog4 from '../../images/blog_able4.webp.webp';
import blog5 from '../../images/blog_able5.webp.webp';
import blog6 from '../../images/blog_able6.jpeg';
import './blog.css';

export default function Blog() {
    const paragraphs = [
        {
            image: blog1,
            text: "A person with a disability faces various obstacles while trying to find and maintain employment. Persons with impairments may occasionally earn less money than people without disabilities."
        },
        {
            image: blog2,
            text: "In other instances, you'll find them being treated unfairly at work and stigmatized as unreliable individuals merely because of their condition."
        },
        {
            image: blog3,
            text: "Despite the Disabilities Act ensuring equal opportunities for all, disabled people consistently have poor employment rates. India has nearly 3 crore people who suffer from a disability (PwD). It is estimated that 1.3 crore people are employable but about one-third or 34 lakh of them are employed, as per July 2021 statistics. Since then, the rate has decreased much more."
        },
        {
            image: blog4,
            text: "Finding employment is challenging for people with impairments due to prejudice and discrimination against them. However, there are additional variables, which a recent study has examined, that discourage individuals with impairments from looking for work in the first place."
        },
        {
            image: blog5,
            text: "The responses offer the government and employers crucial information they require to increase the accessibility of employment prospects for people with disabilities."
        },
        {
            image: blog6,
            text: "There are laws against this type of abuse, but in recent times, numerous publications have called out employers who do not support recognizing disabled people as human beings with equal possibilities. People with disabilities face numerous obstacles both when working and when looking for work, be it on-campus or remote work."
        },
    ];

    return (
        <div className="bl-page">
            {/* Hero banner */}
            <div className="bl-hero">
                <span className="bl-ring bl-ring-1" />
                <span className="bl-ring bl-ring-2" />
                <span className="bl-dots" />
                <div className="bl-hero-icon">
                    <svg viewBox="0 0 64 64" aria-hidden="true">
                        <g fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="8" y="20" width="48" height="32" rx="6" />
                            <path d="M24 20v-5a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v5" />
                            <path d="M8 34h48" />
                        </g>
                        <rect x="28" y="30" width="8" height="8" rx="2" fill="#f5a623" />
                    </svg>
                </div>
                <div className="bl-hero-stripe" />
                <div className="bl-hero-photo">
                    <img src={blog} alt="blog banner" />
                </div>
            </div>

            <div className="bl-container">
                <header className="bl-header">
                    <h1>Challenges Faced by People with Disabilities in Employment</h1>
                </header>

                <section className="bl-grid">
                    {paragraphs.map((paragraph, index) => (
                        <article className="bl-card" key={index}>
                            <div className="bl-card-img">
                                <img src={paragraph.image} alt={`Blog_Image ${index + 1}`} />
                            </div>
                            <div className="bl-card-body">
                                <p className="bl-card-text">{paragraph.text}</p>
                            </div>
                        </article>
                    ))}
                </section>
            </div>

      
        </div>
    );
}